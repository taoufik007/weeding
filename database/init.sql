CREATE TABLE IF NOT EXISTS users (
  id CHAR(36) PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(32) NOT NULL DEFAULT 'user',
  email_verified_at DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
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
  theme JSON NOT NULL,
  send_mode ENUM('digital', 'postal', 'both') NOT NULL DEFAULT 'digital',
  physical_format VARCHAR(40) NOT NULL DEFAULT 'double',
  physical_paper VARCHAR(40) NOT NULL DEFAULT 'mat',
  physical_finish VARCHAR(40) NOT NULL DEFAULT 'aucune',
  physical_quantity INT UNSIGNED NOT NULL DEFAULT 60,
  rsvp_deadline DATE NULL,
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
