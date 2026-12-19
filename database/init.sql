CREATE TABLE IF NOT EXISTS users (
  id CHAR(36) PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  first_name VARCHAR(80) NOT NULL DEFAULT '',
  last_name VARCHAR(80) NOT NULL DEFAULT '',
  email VARCHAR(255) NOT NULL UNIQUE,
  phone VARCHAR(24) NOT NULL DEFAULT '',
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(32) NOT NULL DEFAULT 'user',
  account_status ENUM('pending', 'approved', 'rejected', 'blocked') NOT NULL DEFAULT 'approved',
  verification_method ENUM('email', 'whatsapp') NULL,
  email_verified_at DATETIME NULL,
  phone_verified_at DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS registration_challenges (
  id CHAR(36) PRIMARY KEY,
  first_name VARCHAR(80) NOT NULL,
  last_name VARCHAR(80) NOT NULL,
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(24) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  package_key VARCHAR(20) NOT NULL,
  price_mad INT UNSIGNED NOT NULL,
  duration_months TINYINT UNSIGNED NOT NULL,
  verification_method ENUM('email', 'whatsapp') NOT NULL,
  code_hash CHAR(64) NOT NULL,
  verification_token_hash CHAR(64) NULL,
  attempts TINYINT UNSIGNED NOT NULL DEFAULT 0,
  expires_at DATETIME NOT NULL,
  verified_at DATETIME NULL,
  completed_at DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_registration_challenge_email (email, created_at),
  INDEX idx_registration_challenge_expiry (expires_at)
);

CREATE TABLE IF NOT EXISTS package_orders (
  id CHAR(36) PRIMARY KEY,
  user_id CHAR(36) NOT NULL,
  package_key VARCHAR(20) NOT NULL,
  package_name VARCHAR(40) NOT NULL,
  price_mad INT UNSIGNED NOT NULL,
  duration_months TINYINT UNSIGNED NOT NULL,
  model_id VARCHAR(80) NOT NULL,
  payment_method ENUM('gumroad', 'whatsapp_transfer', 'callback') NOT NULL DEFAULT 'callback',
  gumroad_sale_id VARCHAR(128) NULL UNIQUE,
  payment_resume_token_hash CHAR(64) NULL,
  status ENUM('pending_approval', 'approved', 'rejected') NOT NULL DEFAULT 'pending_approval',
  approved_at DATETIME NULL,
  access_expires_at DATETIME NULL,
  approved_by CHAR(36) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_package_orders_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_package_orders_status_created (status, created_at),
  INDEX idx_package_orders_user_created (user_id, created_at)
);

CREATE TABLE IF NOT EXISTS sessions (
  id CHAR(64) PRIMARY KEY,
  user_id CHAR(36) NOT NULL,
  expires_at DATETIME NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_sessions_user_id (user_id),
  INDEX idx_sessions_expires_at (expires_at)
);

CREATE TABLE IF NOT EXISTS password_resets (
  id CHAR(36) PRIMARY KEY,
  user_id CHAR(36) NOT NULL,
  token_hash CHAR(64) NOT NULL UNIQUE,
  expires_at DATETIME NOT NULL,
  used_at DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_password_resets_expires_at (expires_at)
);

CREATE TABLE IF NOT EXISTS weddings (
  id CHAR(36) PRIMARY KEY,
  owner_id CHAR(36) NOT NULL,
  package_order_id CHAR(36) NULL UNIQUE,
  partner_one VARCHAR(120) NOT NULL,
  partner_two VARCHAR(120) NOT NULL,
  wedding_date DATE NULL,
  ceremony_time VARCHAR(40) NOT NULL DEFAULT '',
  venue_name VARCHAR(180) NOT NULL DEFAULT '',
  venue_city VARCHAR(120) NOT NULL DEFAULT '',
  venue_address VARCHAR(255) NOT NULL DEFAULT '',
  invitation_title VARCHAR(180) NOT NULL DEFAULT '',
  welcome_message TEXT NOT NULL,
  closing_message VARCHAR(500) NOT NULL DEFAULT '',
  schedule JSON NOT NULL,
  dress_code VARCHAR(180) NOT NULL DEFAULT '',
  dress_code_note TEXT NOT NULL,
  cover_image LONGTEXT NOT NULL,
  template_id VARCHAR(80) NOT NULL DEFAULT 'edition-luxe',
  selected_model_id VARCHAR(80) NULL,
  theme JSON NOT NULL,
  send_mode ENUM('digital', 'postal', 'both') NOT NULL DEFAULT 'digital',
  physical_format VARCHAR(40) NOT NULL DEFAULT 'double',
  physical_paper VARCHAR(40) NOT NULL DEFAULT 'mat',
  physical_finish VARCHAR(40) NOT NULL DEFAULT 'aucune',
  physical_quantity INT UNSIGNED NOT NULL DEFAULT 60,
  rsvp_deadline DATE NULL,
  model_settings JSON NULL,
  slug VARCHAR(160) NOT NULL UNIQUE,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_weddings_owner FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_weddings_owner_created (owner_id, created_at)
);

CREATE TABLE IF NOT EXISTS guests (
  id CHAR(36) PRIMARY KEY,
  wedding_id CHAR(36) NOT NULL,
  owner_id CHAR(36) NOT NULL,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL DEFAULT '',
  phone VARCHAR(40) NOT NULL DEFAULT '',
  address_line VARCHAR(200) NOT NULL DEFAULT '',
  postal_code VARCHAR(20) NOT NULL DEFAULT '',
  city VARCHAR(80) NOT NULL DEFAULT '',
  country VARCHAR(60) NOT NULL DEFAULT '',
  status ENUM('pending', 'confirmed', 'declined') NOT NULL DEFAULT 'pending',
  party_size TINYINT UNSIGNED NOT NULL DEFAULT 1,
  message VARCHAR(600) NOT NULL DEFAULT '',
  invite_token CHAR(36) NOT NULL UNIQUE,
  source ENUM('link', 'manual') NOT NULL DEFAULT 'link',
  last_reminded_at DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_guests_wedding FOREIGN KEY (wedding_id) REFERENCES weddings(id) ON DELETE CASCADE,
  CONSTRAINT fk_guests_owner FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_guests_wedding_created (wedding_id, created_at),
  INDEX idx_guests_wedding_status (wedding_id, status),
  INDEX idx_guests_owner (owner_id)
);

CREATE TABLE IF NOT EXISTS budget_items (
  id CHAR(36) PRIMARY KEY,
  wedding_id CHAR(36) NOT NULL,
  owner_id CHAR(36) NOT NULL,
  title VARCHAR(160) NOT NULL,
  category VARCHAR(80) NOT NULL DEFAULT 'Autre',
  planned_amount DECIMAL(12,2) NOT NULL DEFAULT 0,
  paid_amount DECIMAL(12,2) NOT NULL DEFAULT 0,
  due_date DATE NULL,
  paid BOOLEAN NOT NULL DEFAULT FALSE,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_budget_items_wedding FOREIGN KEY (wedding_id) REFERENCES weddings(id) ON DELETE CASCADE,
  CONSTRAINT fk_budget_items_owner FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_budget_items_wedding_created (wedding_id, created_at),
  INDEX idx_budget_items_owner (owner_id),
  INDEX idx_budget_items_category (wedding_id, category)
);

CREATE TABLE IF NOT EXISTS seating_tables (
  id CHAR(36) PRIMARY KEY,
  wedding_id CHAR(36) NOT NULL,
  owner_id CHAR(36) NOT NULL,
  name VARCHAR(120) NOT NULL,
  capacity TINYINT UNSIGNED NOT NULL DEFAULT 8,
  sort_order INT UNSIGNED NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_seating_tables_wedding FOREIGN KEY (wedding_id) REFERENCES weddings(id) ON DELETE CASCADE,
  CONSTRAINT fk_seating_tables_owner FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_seating_tables_wedding_order (wedding_id, sort_order)
);

CREATE TABLE IF NOT EXISTS seating_assignments (
  id CHAR(36) PRIMARY KEY,
  wedding_id CHAR(36) NOT NULL,
  owner_id CHAR(36) NOT NULL,
  table_id CHAR(36) NOT NULL,
  guest_id CHAR(36) NOT NULL,
  seat_number TINYINT UNSIGNED NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_seating_assignments_wedding FOREIGN KEY (wedding_id) REFERENCES weddings(id) ON DELETE CASCADE,
  CONSTRAINT fk_seating_assignments_owner FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_seating_assignments_table FOREIGN KEY (table_id) REFERENCES seating_tables(id) ON DELETE CASCADE,
  CONSTRAINT fk_seating_assignments_guest FOREIGN KEY (guest_id) REFERENCES guests(id) ON DELETE CASCADE,
  UNIQUE KEY uq_seating_assignment_guest (wedding_id, guest_id),
  INDEX idx_seating_assignments_table (table_id),
  INDEX idx_seating_assignments_wedding (wedding_id)
);
