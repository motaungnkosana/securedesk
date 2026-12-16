-- SECUREDESK: INITIAL DATABASE SCHEMA
-- Migration: V1

-- 1. ROLES
CREATE TABLE roles (
    code VARCHAR(20) PRIMARY KEY,
    description VARCHAR(100) NOT NULL
);

INSERT INTO roles (code, description) VALUES
('USER', 'Employee who creates and manages own tickets'),
('AGENT', 'Support agent who handles tickets'),
('ADMIN', 'Administrator who manages the system');

-- 2. USERS
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    enabled BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE UNIQUE INDEX uk_users_email_lower
ON users (LOWER(email));

-- 3. USER ROLES
CREATE TABLE user_roles (
    user_id UUID NOT NULL,
    role_code VARCHAR(20) NOT NULL,

    PRIMARY KEY (user_id, role_code),

    CONSTRAINT fk_user_roles_user
        FOREIGN KEY (user_id)
        REFERENCES users(id),

    CONSTRAINT fk_user_roles_role
        FOREIGN KEY (role_code)
        REFERENCES roles(code)
);

-- 4. TICKET CATEGORIES
CREATE TABLE ticket_categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL UNIQUE,
    description VARCHAR(255),
    active BOOLEAN NOT NULL DEFAULT TRUE
);

INSERT INTO ticket_categories (name, description) VALUES
('Hardware', 'Computer equipment and hardware issues'),
('Software', 'Application and software issues'),
('Network', 'Network and connectivity issues'),
('Account Access', 'Login and account access issues'),
('Other', 'Other technical support requests');

-- 5. TICKET NUMBER SEQUENCE
CREATE SEQUENCE ticket_number_seq START WITH 1;

-- 6. TICKETS
CREATE TABLE tickets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    ticket_number BIGINT NOT NULL
        DEFAULT nextval('ticket_number_seq'),

    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,

    status VARCHAR(20) NOT NULL DEFAULT 'OPEN',
    priority VARCHAR(20) NOT NULL DEFAULT 'MEDIUM',

    category_id UUID NOT NULL,
    created_by UUID NOT NULL,
    assigned_to UUID,

    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    resolved_at TIMESTAMPTZ,
    closed_at TIMESTAMPTZ,

    CONSTRAINT uk_ticket_number UNIQUE (ticket_number),

    CONSTRAINT chk_ticket_status
        CHECK (status IN (
            'OPEN',
            'IN_PROGRESS',
            'ON_HOLD',
            'RESOLVED',
            'CLOSED'
        )),

    CONSTRAINT chk_ticket_priority
        CHECK (priority IN (
            'LOW',
            'MEDIUM',
            'HIGH',
            'CRITICAL'
        )),

    CONSTRAINT fk_ticket_category
        FOREIGN KEY (category_id)
        REFERENCES ticket_categories(id),

    CONSTRAINT fk_ticket_creator
        FOREIGN KEY (created_by)
        REFERENCES users(id),

    CONSTRAINT fk_ticket_assignee
        FOREIGN KEY (assigned_to)
        REFERENCES users(id)
);

CREATE INDEX idx_tickets_created_by
ON tickets(created_by);

CREATE INDEX idx_tickets_assigned_to
ON tickets(assigned_to);

CREATE INDEX idx_tickets_status
ON tickets(status);

CREATE INDEX idx_tickets_created_at
ON tickets(created_at);

-- 7. TICKET COMMENTS
CREATE TABLE ticket_comments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    ticket_id UUID NOT NULL,
    author_id UUID NOT NULL,

    content TEXT NOT NULL,
    visibility VARCHAR(20) NOT NULL DEFAULT 'PUBLIC',

    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT chk_comment_visibility
        CHECK (visibility IN ('PUBLIC', 'INTERNAL')),

    CONSTRAINT fk_comment_ticket
        FOREIGN KEY (ticket_id)
        REFERENCES tickets(id),

    CONSTRAINT fk_comment_author
        FOREIGN KEY (author_id)
        REFERENCES users(id)
);

CREATE INDEX idx_comments_ticket_id
ON ticket_comments(ticket_id);

-- 8. AUDIT LOGS
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    actor_id UUID,
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(50) NOT NULL,
    entity_id UUID NOT NULL,

    details JSONB,

    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_audit_actor
        FOREIGN KEY (actor_id)
        REFERENCES users(id)
        ON DELETE SET NULL
);

CREATE INDEX idx_audit_entity
ON audit_logs(entity_type, entity_id);

CREATE INDEX idx_audit_actor
ON audit_logs(actor_id);

CREATE INDEX idx_audit_created_at
ON audit_logs(created_at);

-- 9. PASSWORD RESET TOKENS
CREATE TABLE password_reset_tokens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    user_id UUID NOT NULL,
    token_hash VARCHAR(255) NOT NULL UNIQUE,

    expires_at TIMESTAMPTZ NOT NULL,
    used_at TIMESTAMPTZ,

    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_password_reset_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
);

CREATE INDEX idx_password_reset_user
ON password_reset_tokens(user_id);
