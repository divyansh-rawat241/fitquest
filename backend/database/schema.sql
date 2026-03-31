-- FitQuest Database Schema
-- PostgreSQL relational schema with full normalization

-- ─────────────────────────────────────────────
-- USERS
-- ─────────────────────────────────────────────
CREATE TABLE users (
  id            SERIAL PRIMARY KEY,
  username      VARCHAR(50)  NOT NULL UNIQUE,
  email         VARCHAR(255) NOT NULL UNIQUE,
  password_hash TEXT         NOT NULL,
  avatar_url    TEXT,
  level         INT          NOT NULL DEFAULT 1,
  xp            INT          NOT NULL DEFAULT 0,
  total_xp      INT          NOT NULL DEFAULT 0,
  streak        INT          NOT NULL DEFAULT 0,
  last_active   DATE,
  weight_kg     DECIMAL(5,2),
  height_cm     DECIMAL(5,2),
  goal          VARCHAR(50)  DEFAULT 'general_fitness', -- lose_weight | build_muscle | general_fitness
  created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_level ON users(level DESC);

-- ─────────────────────────────────────────────
-- WORKOUTS (templates)
-- ─────────────────────────────────────────────
CREATE TABLE workouts (
  id          SERIAL PRIMARY KEY,
  user_id     INT          NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name        VARCHAR(100) NOT NULL,
  description TEXT,
  category    VARCHAR(50)  DEFAULT 'strength',  -- strength | cardio | flexibility | hiit
  duration_min INT,
  xp_reward   INT          NOT NULL DEFAULT 50,
  is_public   BOOLEAN      NOT NULL DEFAULT FALSE,
  created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_workouts_user ON workouts(user_id);

-- ─────────────────────────────────────────────
-- EXERCISES (linked to workouts)
-- ─────────────────────────────────────────────
CREATE TABLE exercises (
  id           SERIAL PRIMARY KEY,
  workout_id   INT         NOT NULL REFERENCES workouts(id) ON DELETE CASCADE,
  name         VARCHAR(100) NOT NULL,
  sets         INT,
  reps         INT,
  weight_kg    DECIMAL(5,2),
  duration_sec INT,
  notes        TEXT,
  order_index  INT          NOT NULL DEFAULT 0
);
CREATE INDEX idx_exercises_workout ON exercises(workout_id);

-- ─────────────────────────────────────────────
-- WORKOUT LOGS (completed sessions)
-- ─────────────────────────────────────────────
CREATE TABLE workout_logs (
  id           SERIAL PRIMARY KEY,
  user_id      INT         NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  workout_id   INT         REFERENCES workouts(id) ON DELETE SET NULL,
  name         VARCHAR(100),
  duration_min INT,
  calories_burned INT,
  xp_earned    INT         NOT NULL DEFAULT 0,
  notes        TEXT,
  completed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_workout_logs_user ON workout_logs(user_id);
CREATE INDEX idx_workout_logs_date ON workout_logs(completed_at DESC);

-- ─────────────────────────────────────────────
-- MEALS
-- ─────────────────────────────────────────────
CREATE TABLE meals (
  id          SERIAL PRIMARY KEY,
  user_id     INT          NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name        VARCHAR(100) NOT NULL,
  meal_type   VARCHAR(30)  NOT NULL DEFAULT 'lunch', -- breakfast | lunch | dinner | snack
  calories    INT,
  protein_g   DECIMAL(6,2),
  carbs_g     DECIMAL(6,2),
  fat_g       DECIMAL(6,2),
  logged_at   DATE         NOT NULL DEFAULT CURRENT_DATE,
  created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_meals_user      ON meals(user_id);
CREATE INDEX idx_meals_logged_at ON meals(logged_at DESC);

-- ─────────────────────────────────────────────
-- RECIPES
-- ─────────────────────────────────────────────
CREATE TABLE recipes (
  id           SERIAL PRIMARY KEY,
  user_id      INT          NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name         VARCHAR(100) NOT NULL,
  description  TEXT,
  instructions TEXT,
  prep_min     INT,
  cook_min     INT,
  servings     INT          DEFAULT 1,
  calories_per_serving INT,
  protein_g    DECIMAL(6,2),
  carbs_g      DECIMAL(6,2),
  fat_g        DECIMAL(6,2),
  tags         TEXT[],
  is_public    BOOLEAN      NOT NULL DEFAULT FALSE,
  created_at   TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_recipes_user ON recipes(user_id);

-- ─────────────────────────────────────────────
-- GROCERY ITEMS (linked to recipes or standalone)
-- ─────────────────────────────────────────────
CREATE TABLE grocery_items (
  id          SERIAL PRIMARY KEY,
  user_id     INT         NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  recipe_id   INT         REFERENCES recipes(id) ON DELETE SET NULL,
  name        VARCHAR(100) NOT NULL,
  quantity    VARCHAR(50),
  unit        VARCHAR(30),
  category    VARCHAR(50) DEFAULT 'other', -- produce | dairy | meat | grains | other
  is_checked  BOOLEAN     NOT NULL DEFAULT FALSE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_grocery_user ON grocery_items(user_id);

-- ─────────────────────────────────────────────
-- XP LOGS (audit trail for gamification)
-- ─────────────────────────────────────────────
CREATE TABLE xp_logs (
  id          SERIAL PRIMARY KEY,
  user_id     INT         NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  amount      INT         NOT NULL,
  reason      VARCHAR(100) NOT NULL, -- e.g. "Completed workout", "Logged meal"
  ref_type    VARCHAR(50),           -- workout_log | meal | achievement
  ref_id      INT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_xp_logs_user ON xp_logs(user_id);

-- ─────────────────────────────────────────────
-- ACHIEVEMENTS (catalog)
-- ─────────────────────────────────────────────
CREATE TABLE achievements (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR(100) NOT NULL UNIQUE,
  description TEXT,
  icon        VARCHAR(50)  DEFAULT '🏆',
  xp_reward   INT          NOT NULL DEFAULT 100,
  condition_type VARCHAR(50), -- streak | workouts_total | level | calories_burned
  condition_value INT
);

-- ─────────────────────────────────────────────
-- USER ACHIEVEMENTS (junction table)
-- ─────────────────────────────────────────────
CREATE TABLE user_achievements (
  id             SERIAL PRIMARY KEY,
  user_id        INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  achievement_id INT NOT NULL REFERENCES achievements(id) ON DELETE CASCADE,
  earned_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, achievement_id)
);
CREATE INDEX idx_user_achievements_user ON user_achievements(user_id);

-- ─────────────────────────────────────────────
-- FRIENDSHIPS (many-to-many via self-join)
-- ─────────────────────────────────────────────
CREATE TABLE friendships (
  id          SERIAL PRIMARY KEY,
  requester_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  addressee_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  status       VARCHAR(20) NOT NULL DEFAULT 'pending', -- pending | accepted | blocked
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(requester_id, addressee_id),
  CHECK (requester_id <> addressee_id)
);
CREATE INDEX idx_friendships_requester ON friendships(requester_id);
CREATE INDEX idx_friendships_addressee ON friendships(addressee_id);

-- ─────────────────────────────────────────────
-- QUICK NOTES (dashboard widget)
-- ─────────────────────────────────────────────
CREATE TABLE quick_notes (
  id         SERIAL PRIMARY KEY,
  user_id    INT  NOT NULL REFERENCES users(id) ON DELETE CASCADE UNIQUE,
  content    TEXT NOT NULL DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
