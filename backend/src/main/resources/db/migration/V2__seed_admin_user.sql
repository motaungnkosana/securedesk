-- SECUREDESK: SEED INITIAL ADMINISTRATOR
-- Migration: V2
--
-- Password: Admin@SecureDesk1
-- Hash generated with BCrypt cost 12.
-- Change this password immediately after first login.

INSERT INTO users (id, email, password_hash, first_name, last_name, enabled)
VALUES (
    'a0000000-0000-0000-0000-000000000001',
    'admin@securedesk.local',
    '$2a$12$pCNKaQqy7MTNOHPkIQdMWuQ8t0D0GVGF3qPuqIMuJ5R0.fWe/dLEi',
    'System',
    'Administrator',
    TRUE
);

INSERT INTO user_roles (user_id, role_code)
VALUES ('a0000000-0000-0000-0000-000000000001', 'ADMIN');
