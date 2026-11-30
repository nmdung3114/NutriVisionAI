/* =====================================================================
   Tài khoản PostgreSQL cho nhóm Pipeline (dbt / Airflow) – chạy 1 lần, chạy lại an toàn.
   Nguyên tắc quyền tối thiểu:
     - ĐỌC toàn bộ bảng nghiệp vụ của web (schema public), TRỪ dữ liệu bí mật (mật khẩu, token).
     - GHI (thêm/sửa) duy nhất bảng public.thuc_pham_tham_chieu (pipeline cung cấp dữ liệu thực phẩm cho web).
     - Toàn quyền tạo bảng/view trong 2 schema riêng: staging, marts (đầu ra của dbt).
   Chạy bằng psql (mật khẩu truyền qua biến, không ghi cứng vào file):
     docker exec -i nutrivision-postgres psql -U nutrivision -d nutrivision \
       -v ON_ERROR_STOP=1 -v pipeline_password='<mật khẩu mạnh>' < database/pipeline-access.sql
   Trong đề tài, mật khẩu này nên được lưu trong HashiCorp Vault.
   ===================================================================== */

-- Tạo hoặc đặt lại mật khẩu role đăng nhập
SELECT format('CREATE ROLE nutrivision_pipeline LOGIN PASSWORD %L', :'pipeline_password')
WHERE NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'nutrivision_pipeline') \gexec
SELECT format('ALTER ROLE nutrivision_pipeline LOGIN PASSWORD %L', :'pipeline_password') \gexec

GRANT CONNECT ON DATABASE nutrivision TO nutrivision_pipeline;

-- Schema riêng cho dbt
CREATE SCHEMA IF NOT EXISTS staging AUTHORIZATION nutrivision_pipeline;
CREATE SCHEMA IF NOT EXISTS marts AUTHORIZATION nutrivision_pipeline;

-- Đọc dữ liệu nghiệp vụ (cả bảng được migration tạo sau này)
GRANT USAGE ON SCHEMA public TO nutrivision_pipeline;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO nutrivision_pipeline;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT ON TABLES TO nutrivision_pipeline;

-- Không cho đọc bí mật: bỏ quyền cả bảng token và lịch sử migration,
-- bảng nguoi_dung chỉ cho đọc các cột không nhạy cảm (quyền theo cột).
REVOKE SELECT ON public.token_lam_moi, public.ef_migrations_history FROM nutrivision_pipeline;
REVOKE SELECT ON public.nguoi_dung FROM nutrivision_pipeline;
DO $$
DECLARE cols text;
BEGIN
  SELECT string_agg(quote_ident(column_name), ', ' ORDER BY ordinal_position) INTO cols
  FROM information_schema.columns
  WHERE table_schema = 'public' AND table_name = 'nguoi_dung'
    AND column_name NOT IN ('mat_khau_hash', 'token_xac_thuc_email', 'token_dat_lai_mat_khau');
  EXECUTE format('GRANT SELECT (%s) ON public.nguoi_dung TO nutrivision_pipeline', cols);
END $$;

-- Ghi dữ liệu thực phẩm tham chiếu (upsert theo ma_thuc_pham; ngừng dùng thì đặt dang_hoat_dong = false, KHÔNG xóa
-- vì thanh_phan_bua_an đang tham chiếu tới)
GRANT INSERT, UPDATE ON public.thuc_pham_tham_chieu TO nutrivision_pipeline;
REVOKE DELETE ON public.thuc_pham_tham_chieu FROM nutrivision_pipeline;

\echo 'Đã cấp quyền cho nutrivision_pipeline.'
