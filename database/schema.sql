-- MoodAnime database schema
-- Target: MySQL-compatible database (the production deployment uses TiDB Cloud).
-- The binary collation matches production: usernames and emails are compared case-sensitively.
-- Tables are created in dependency order: users and anime first, then the
-- tables that reference them.

CREATE TABLE IF NOT EXISTS users (
  id            INT           NOT NULL AUTO_INCREMENT,
  username      VARCHAR(50)   NOT NULL,
  email         VARCHAR(100)  NOT NULL,
  password_hash VARCHAR(200)  NOT NULL,
  created_at    TIMESTAMP     NULL DEFAULT CURRENT_TIMESTAMP,
  profileimage  VARCHAR(200)  NULL DEFAULT 'https://api.dicebear.com/7.x/avataaars/svg?seed=default',
  is_admin      TINYINT(1)    NULL DEFAULT 0,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_username (username),
  UNIQUE KEY uq_users_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

-- approved: 0 = pending review, 1 = approved (publicly visible), 2 = rejected
CREATE TABLE IF NOT EXISTS anime (
  id         INT           NOT NULL AUTO_INCREMENT,
  title      VARCHAR(100)  NOT NULL,
  coverimage VARCHAR(200)  NOT NULL,
  synopsis   VARCHAR(500)  NOT NULL,
  rating     DECIMAL(3,1)  NOT NULL,
  trailer    VARCHAR(200)  NULL,
  approved   TINYINT(1)    NULL DEFAULT 0,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

CREATE TABLE IF NOT EXISTS tags (
  id       INT          NOT NULL AUTO_INCREMENT,
  anime_id INT          NOT NULL,
  tag_name VARCHAR(50)  NOT NULL,
  PRIMARY KEY (id),
  CONSTRAINT fk_tags_anime FOREIGN KEY (anime_id) REFERENCES anime (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

CREATE TABLE IF NOT EXISTS characters (
  id          INT           NOT NULL AUTO_INCREMENT,
  anime_id    INT           NOT NULL,
  name        VARCHAR(100)  NOT NULL,
  role        VARCHAR(50)   NULL,
  description VARCHAR(300)  NULL,
  image       VARCHAR(200)  NULL,
  PRIMARY KEY (id),
  CONSTRAINT fk_characters_anime FOREIGN KEY (anime_id) REFERENCES anime (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

CREATE TABLE IF NOT EXISTS comments (
  id           INT           NOT NULL AUTO_INCREMENT,
  anime_id     INT           NOT NULL,
  user_id      INT           NOT NULL,
  comment_text VARCHAR(500)  NOT NULL,
  created_at   TIMESTAMP     NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  CONSTRAINT fk_comments_anime FOREIGN KEY (anime_id) REFERENCES anime (id),
  CONSTRAINT fk_comments_user  FOREIGN KEY (user_id)  REFERENCES users (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

-- One watch-list entry per user and anime.
CREATE TABLE IF NOT EXISTS favorites (
  id         INT        NOT NULL AUTO_INCREMENT,
  anime_id   INT        NOT NULL,
  user_id    INT        NOT NULL,
  status     ENUM('watching','completed','plan_to_watch','dropped') NULL DEFAULT 'plan_to_watch',
  created_at TIMESTAMP  NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_favorites_anime_user (anime_id, user_id),
  CONSTRAINT fk_favorites_anime FOREIGN KEY (anime_id) REFERENCES anime (id),
  CONSTRAINT fk_favorites_user  FOREIGN KEY (user_id)  REFERENCES users (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

-- One reaction per user and anime is maintained by the application, not by a constraint.
CREATE TABLE IF NOT EXISTS reactions (
  id            INT        NOT NULL AUTO_INCREMENT,
  anime_id      INT        NOT NULL,
  user_id       INT        NOT NULL,
  reaction_type ENUM('like','dislike','love','hate') NOT NULL,
  created_at    TIMESTAMP  NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  CONSTRAINT fk_reactions_anime FOREIGN KEY (anime_id) REFERENCES anime (id),
  CONSTRAINT fk_reactions_user  FOREIGN KEY (user_id)  REFERENCES users (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;
