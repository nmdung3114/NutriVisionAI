CREATE TABLE IF NOT EXISTS ef_migrations_history (
    "MigrationId" character varying(150) NOT NULL,
    "ProductVersion" character varying(32) NOT NULL,
    CONSTRAINT "PK_ef_migrations_history" PRIMARY KEY ("MigrationId")
);

START TRANSACTION;


DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM ef_migrations_history WHERE "MigrationId" = '20261130012922_KhoiTao') THEN
    CREATE TABLE nguoi_dung (
        id uuid NOT NULL,
        email character varying(256) NOT NULL,
        email_da_xac_thuc boolean NOT NULL,
        mat_khau_hash text NOT NULL,
        ho_ten character varying(100) NOT NULL,
        trang_thai character varying(30) NOT NULL,
        vai_tro character varying(30) NOT NULL,
        so_lan_dang_nhap_sai integer NOT NULL,
        thoi_gian_het_han_khoa timestamp with time zone,
        token_xac_thuc_email character varying(128),
        thoi_gian_het_han_xac_thuc timestamp with time zone,
        token_dat_lai_mat_khau character varying(128),
        thoi_gian_het_han_dat_lai timestamp with time zone,
        ngay_tao timestamp with time zone NOT NULL,
        ngay_cap_nhat timestamp with time zone NOT NULL,
        CONSTRAINT pk_nguoi_dung PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM ef_migrations_history WHERE "MigrationId" = '20261130012922_KhoiTao') THEN
    CREATE TABLE thuc_pham_tham_chieu (
        id uuid NOT NULL,
        ma_thuc_pham character varying(50) NOT NULL,
        ten_thuc_pham character varying(200) NOT NULL,
        nhom_thuc_pham character varying(100) NOT NULL,
        don_vi_chuan character varying(50) NOT NULL,
        khoi_luong_chuan numeric(6,2) NOT NULL,
        calo_tren_100g numeric(6,2) NOT NULL,
        chat_dam_tren_100g numeric(6,2) NOT NULL,
        tinh_bot_tren_100g numeric(6,2) NOT NULL,
        chat_beo_tren_100g numeric(6,2) NOT NULL,
        chat_xo_tren_100g numeric(6,2) NOT NULL,
        dang_hoat_dong boolean NOT NULL,
        CONSTRAINT pk_thuc_pham_tham_chieu PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM ef_migrations_history WHERE "MigrationId" = '20261130012922_KhoiTao') THEN
    CREATE TABLE bua_an (
        id uuid NOT NULL,
        nguoi_dung_id uuid NOT NULL,
        loai_bua_an character varying(20) NOT NULL,
        ngay_an date NOT NULL,
        thoi_gian_ghi_nhan timestamp with time zone NOT NULL,
        ten_mon_an character varying(200) NOT NULL,
        duong_dan_hinh_anh character varying(500),
        tong_calo numeric(7,2) NOT NULL,
        tong_chat_dam numeric(6,2) NOT NULL,
        tong_tinh_bot numeric(6,2) NOT NULL,
        tong_chat_beo numeric(6,2) NOT NULL,
        tong_chat_xo numeric(6,2) NOT NULL,
        tao_tu_ai boolean NOT NULL,
        da_xac_nhan boolean NOT NULL,
        da_xoa boolean NOT NULL,
        ngay_tao timestamp with time zone NOT NULL,
        ngay_cap_nhat timestamp with time zone NOT NULL,
        CONSTRAINT pk_bua_an PRIMARY KEY (id),
        CONSTRAINT fk_bua_an_nguoi_dung_nguoi_dung_id FOREIGN KEY (nguoi_dung_id) REFERENCES nguoi_dung (id) ON DELETE CASCADE
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM ef_migrations_history WHERE "MigrationId" = '20261130012922_KhoiTao') THEN
    CREATE TABLE ho_so_nguoi_dung (
        id uuid NOT NULL,
        nguoi_dung_id uuid NOT NULL,
        ngay_sinh date NOT NULL,
        gioi_tinh character varying(10) NOT NULL,
        chieu_cao numeric(5,2) NOT NULL,
        can_nang numeric(5,2) NOT NULL,
        muc_do_van_dong character varying(30) NOT NULL,
        chi_so_bmi numeric(4,2) NOT NULL,
        chi_so_bmr numeric(6,2) NOT NULL,
        chi_so_tdee numeric(6,2) NOT NULL,
        muc_tieu_calo numeric(6,2) NOT NULL,
        duong_dan_anh_dai_dien character varying(500),
        ngay_cap_nhat timestamp with time zone NOT NULL,
        CONSTRAINT pk_ho_so_nguoi_dung PRIMARY KEY (id),
        CONSTRAINT fk_ho_so_nguoi_dung_nguoi_dung_nguoi_dung_id FOREIGN KEY (nguoi_dung_id) REFERENCES nguoi_dung (id) ON DELETE CASCADE
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM ef_migrations_history WHERE "MigrationId" = '20261130012922_KhoiTao') THEN
    CREATE TABLE nhat_ky_can_nang (
        id uuid NOT NULL,
        nguoi_dung_id uuid NOT NULL,
        ngay date NOT NULL,
        can_nang numeric(5,2) NOT NULL,
        ghi_chu character varying(200),
        ngay_tao timestamp with time zone NOT NULL,
        ngay_cap_nhat timestamp with time zone NOT NULL,
        CONSTRAINT pk_nhat_ky_can_nang PRIMARY KEY (id),
        CONSTRAINT fk_nhat_ky_can_nang_nguoi_dung_nguoi_dung_id FOREIGN KEY (nguoi_dung_id) REFERENCES nguoi_dung (id) ON DELETE CASCADE
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM ef_migrations_history WHERE "MigrationId" = '20261130012922_KhoiTao') THEN
    CREATE TABLE nhat_ky_he_thong (
        id uuid NOT NULL,
        nguoi_dung_thuc_hien_id uuid,
        loai_hanh_dong character varying(50) NOT NULL,
        bang_tac_dong character varying(50),
        id_doi_tuong character varying(100),
        chi_tiet text,
        dia_chi_ip character varying(50),
        ngay_tao timestamp with time zone NOT NULL,
        CONSTRAINT pk_nhat_ky_he_thong PRIMARY KEY (id),
        CONSTRAINT fk_nhat_ky_he_thong_nguoi_dung_nguoi_dung_thuc_hien_id FOREIGN KEY (nguoi_dung_thuc_hien_id) REFERENCES nguoi_dung (id) ON DELETE SET NULL
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM ef_migrations_history WHERE "MigrationId" = '20261130012922_KhoiTao') THEN
    CREATE TABLE nhat_ky_nuoc_uong (
        id uuid NOT NULL,
        nguoi_dung_id uuid NOT NULL,
        ngay date NOT NULL,
        luong_ml integer NOT NULL,
        ngay_cap_nhat timestamp with time zone NOT NULL,
        CONSTRAINT pk_nhat_ky_nuoc_uong PRIMARY KEY (id),
        CONSTRAINT ck_nhat_ky_nuoc_uong_luong_ml CHECK ("luong_ml" >= 0 AND "luong_ml" <= 10000),
        CONSTRAINT fk_nhat_ky_nuoc_uong_nguoi_dung_nguoi_dung_id FOREIGN KEY (nguoi_dung_id) REFERENCES nguoi_dung (id) ON DELETE CASCADE
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM ef_migrations_history WHERE "MigrationId" = '20261130012922_KhoiTao') THEN
    CREATE TABLE token_lam_moi (
        id uuid NOT NULL,
        nguoi_dung_id uuid NOT NULL,
        ma_token character varying(500) NOT NULL,
        thoi_gian_het_han timestamp with time zone NOT NULL,
        da_su_dung boolean NOT NULL,
        da_thu_hoi boolean NOT NULL,
        ngay_tao timestamp with time zone NOT NULL,
        ma_phien uuid NOT NULL,
        token_thay_the_id uuid,
        CONSTRAINT pk_token_lam_moi PRIMARY KEY (id),
        CONSTRAINT fk_token_lam_moi_nguoi_dung_nguoi_dung_id FOREIGN KEY (nguoi_dung_id) REFERENCES nguoi_dung (id) ON DELETE CASCADE
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM ef_migrations_history WHERE "MigrationId" = '20261130012922_KhoiTao') THEN
    CREATE TABLE tong_hop_dinh_duong_ngay (
        id uuid NOT NULL,
        nguoi_dung_id uuid NOT NULL,
        ngay date NOT NULL,
        tong_calo numeric(7,2) NOT NULL,
        tong_chat_dam numeric(6,2) NOT NULL,
        tong_tinh_bot numeric(6,2) NOT NULL,
        tong_chat_beo numeric(6,2) NOT NULL,
        tong_chat_xo numeric(6,2) NOT NULL,
        so_bua_an_da_ghi integer NOT NULL,
        muc_tieu_calo_ngay numeric(6,2) NOT NULL,
        ngay_cap_nhat timestamp with time zone NOT NULL,
        CONSTRAINT pk_tong_hop_dinh_duong_ngay PRIMARY KEY (id),
        CONSTRAINT fk_tong_hop_dinh_duong_ngay_nguoi_dung_nguoi_dung_id FOREIGN KEY (nguoi_dung_id) REFERENCES nguoi_dung (id) ON DELETE CASCADE
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM ef_migrations_history WHERE "MigrationId" = '20261130012922_KhoiTao') THEN
    CREATE TABLE lich_su_nhan_dien_ai (
        id uuid NOT NULL,
        nguoi_dung_id uuid NOT NULL,
        bua_an_id uuid,
        duong_dan_hinh_anh character varying(500) NOT NULL,
        phan_hoi_ai_goc text,
        ten_mon_ai_doan character varying(200),
        ten_mon_nguoi_dung_chot character varying(200),
        do_tin_cay numeric(4,3),
        nguoi_dung_co_sua boolean NOT NULL,
        thoi_gian_xu_ly_ms integer,
        da_huy boolean NOT NULL,
        ngay_tao timestamp with time zone NOT NULL,
        ngay_cap_nhat timestamp with time zone NOT NULL,
        CONSTRAINT pk_lich_su_nhan_dien_ai PRIMARY KEY (id),
        CONSTRAINT fk_lich_su_nhan_dien_ai_bua_an_bua_an_id FOREIGN KEY (bua_an_id) REFERENCES bua_an (id) ON DELETE SET NULL,
        CONSTRAINT fk_lich_su_nhan_dien_ai_nguoi_dung_nguoi_dung_id FOREIGN KEY (nguoi_dung_id) REFERENCES nguoi_dung (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM ef_migrations_history WHERE "MigrationId" = '20261130012922_KhoiTao') THEN
    CREATE TABLE thanh_phan_bua_an (
        id uuid NOT NULL,
        bua_an_id uuid NOT NULL,
        thuc_pham_tham_chieu_id uuid,
        ten_thanh_phan character varying(200) NOT NULL,
        khau_phan numeric(6,2) NOT NULL,
        don_vi_tinh character varying(50) NOT NULL,
        khoi_luong_quy_doi_gram numeric(6,2) NOT NULL,
        luong_calo numeric(7,2) NOT NULL,
        luong_chat_dam numeric(6,2) NOT NULL,
        luong_tinh_bot numeric(6,2) NOT NULL,
        luong_chat_beo numeric(6,2) NOT NULL,
        luong_chat_xo numeric(6,2) NOT NULL,
        CONSTRAINT pk_thanh_phan_bua_an PRIMARY KEY (id),
        CONSTRAINT fk_thanh_phan_bua_an_bua_an_bua_an_id FOREIGN KEY (bua_an_id) REFERENCES bua_an (id) ON DELETE CASCADE,
        CONSTRAINT fk_thanh_phan_bua_an_thuc_pham_tham_chieu_thuc_pham_tham_chieu_id FOREIGN KEY (thuc_pham_tham_chieu_id) REFERENCES thuc_pham_tham_chieu (id) ON DELETE SET NULL
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM ef_migrations_history WHERE "MigrationId" = '20261130012922_KhoiTao') THEN
    CREATE INDEX ix_bua_an_nguoi_dung_id_ngay_an ON bua_an (nguoi_dung_id, ngay_an);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM ef_migrations_history WHERE "MigrationId" = '20261130012922_KhoiTao') THEN
    CREATE UNIQUE INDEX ix_ho_so_nguoi_dung_nguoi_dung_id ON ho_so_nguoi_dung (nguoi_dung_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM ef_migrations_history WHERE "MigrationId" = '20261130012922_KhoiTao') THEN
    CREATE UNIQUE INDEX ix_lich_su_nhan_dien_ai_bua_an_id ON lich_su_nhan_dien_ai (bua_an_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM ef_migrations_history WHERE "MigrationId" = '20261130012922_KhoiTao') THEN
    CREATE INDEX ix_lich_su_nhan_dien_ai_ngay_cap_nhat ON lich_su_nhan_dien_ai (ngay_cap_nhat);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM ef_migrations_history WHERE "MigrationId" = '20261130012922_KhoiTao') THEN
    CREATE INDEX ix_lich_su_nhan_dien_ai_nguoi_dung_id ON lich_su_nhan_dien_ai (nguoi_dung_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM ef_migrations_history WHERE "MigrationId" = '20261130012922_KhoiTao') THEN
    CREATE UNIQUE INDEX ix_nguoi_dung_email ON nguoi_dung (email);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM ef_migrations_history WHERE "MigrationId" = '20261130012922_KhoiTao') THEN
    CREATE INDEX ix_nguoi_dung_token_dat_lai_mat_khau ON nguoi_dung (token_dat_lai_mat_khau);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM ef_migrations_history WHERE "MigrationId" = '20261130012922_KhoiTao') THEN
    CREATE INDEX ix_nguoi_dung_token_xac_thuc_email ON nguoi_dung (token_xac_thuc_email);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM ef_migrations_history WHERE "MigrationId" = '20261130012922_KhoiTao') THEN
    CREATE UNIQUE INDEX ix_nhat_ky_can_nang_nguoi_dung_id_ngay ON nhat_ky_can_nang (nguoi_dung_id, ngay);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM ef_migrations_history WHERE "MigrationId" = '20261130012922_KhoiTao') THEN
    CREATE INDEX ix_nhat_ky_he_thong_ngay_tao ON nhat_ky_he_thong (ngay_tao);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM ef_migrations_history WHERE "MigrationId" = '20261130012922_KhoiTao') THEN
    CREATE INDEX ix_nhat_ky_he_thong_nguoi_dung_thuc_hien_id ON nhat_ky_he_thong (nguoi_dung_thuc_hien_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM ef_migrations_history WHERE "MigrationId" = '20261130012922_KhoiTao') THEN
    CREATE UNIQUE INDEX ix_nhat_ky_nuoc_uong_nguoi_dung_id_ngay ON nhat_ky_nuoc_uong (nguoi_dung_id, ngay);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM ef_migrations_history WHERE "MigrationId" = '20261130012922_KhoiTao') THEN
    CREATE INDEX ix_thanh_phan_bua_an_bua_an_id ON thanh_phan_bua_an (bua_an_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM ef_migrations_history WHERE "MigrationId" = '20261130012922_KhoiTao') THEN
    CREATE INDEX ix_thanh_phan_bua_an_thuc_pham_tham_chieu_id ON thanh_phan_bua_an (thuc_pham_tham_chieu_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM ef_migrations_history WHERE "MigrationId" = '20261130012922_KhoiTao') THEN
    CREATE UNIQUE INDEX ix_thuc_pham_tham_chieu_ma_thuc_pham ON thuc_pham_tham_chieu (ma_thuc_pham);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM ef_migrations_history WHERE "MigrationId" = '20261130012922_KhoiTao') THEN
    CREATE INDEX ix_token_lam_moi_ma_phien ON token_lam_moi (ma_phien);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM ef_migrations_history WHERE "MigrationId" = '20261130012922_KhoiTao') THEN
    CREATE UNIQUE INDEX ix_token_lam_moi_ma_token ON token_lam_moi (ma_token);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM ef_migrations_history WHERE "MigrationId" = '20261130012922_KhoiTao') THEN
    CREATE INDEX ix_token_lam_moi_nguoi_dung_id ON token_lam_moi (nguoi_dung_id);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM ef_migrations_history WHERE "MigrationId" = '20261130012922_KhoiTao') THEN
    CREATE UNIQUE INDEX ix_tong_hop_dinh_duong_ngay_nguoi_dung_id_ngay ON tong_hop_dinh_duong_ngay (nguoi_dung_id, ngay);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM ef_migrations_history WHERE "MigrationId" = '20261130012922_KhoiTao') THEN
    INSERT INTO ef_migrations_history ("MigrationId", "ProductVersion")
    VALUES ('20261130012922_KhoiTao', '8.0.34');
    END IF;
END $EF$;
COMMIT;

START TRANSACTION;


DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM ef_migrations_history WHERE "MigrationId" = '20261201041654_BoNhatKyNuocUong') THEN
    DROP TABLE nhat_ky_nuoc_uong;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM ef_migrations_history WHERE "MigrationId" = '20261201041654_BoNhatKyNuocUong') THEN
    INSERT INTO ef_migrations_history ("MigrationId", "ProductVersion")
    VALUES ('20261201041654_BoNhatKyNuocUong', '8.0.34');
    END IF;
END $EF$;
COMMIT;

