-- FitQuest Seed Data
-- Run AFTER schema.sql

-- Demo user password is: password123
-- Hash generated with bcrypt rounds=10
INSERT INTO users (username, email, password_hash, level, xp, total_xp, streak, last_active, weight_kg, height_cm, goal)
VALUES
  ('rohit',   'rohit@example.com',   '$2b$10$9z8g1K5jJz1r3A4e7mH.XO9CxwE/P3YQzNwBcDF2gIqcUrVvZ5rku', 12, 1350, 2450, 14, CURRENT_DATE, 75.5, 178, 'build_muscle'),
  ('priya',   'priya@example.com',   '$2b$10$9z8g1K5jJz1r3A4e7mH.XO9CxwE/P3YQzNwBcDF2gIqcUrVvZ5rku', 8,  800,  1600, 7,  CURRENT_DATE, 58.0, 162, 'lose_weight'),
  ('arjun',   'arjun@example.com',   '$2b$10$9z8g1K5jJz1r3A4e7mH.XO9CxwE/P3YQzNwBcDF2gIqcUrVvZ5rku', 15, 200,  3900, 21, CURRENT_DATE, 82.0, 180, 'build_muscle'),
  ('demo',    'demo@fitquest.com',   '$2b$10$9z8g1K5jJz1r3A4e7mH.XO9CxwE/P3YQzNwBcDF2gIqcUrVvZ5rku', 5,  500,  900,  3,  CURRENT_DATE, 70.0, 175, 'general_fitness');

-- Achievements catalog
INSERT INTO achievements (name, description, icon, xp_reward, condition_type, condition_value) VALUES
  ('First Step',         'Complete your first workout',            '👟', 50,  'workouts_total', 1),
  ('Week Warrior',       'Maintain a 7-day streak',               '🔥', 100, 'streak',          7),
  ('Iron Will',          'Maintain a 30-day streak',              '💪', 500, 'streak',          30),
  ('Centurion',          'Complete 100 workouts',                 '💯', 300, 'workouts_total', 100),
  ('Level 10',           'Reach Level 10',                        '⭐', 200, 'level',           10),
  ('Calorie Crusher',    'Burn 10,000 calories total',            '🔥', 250, 'calories_burned', 10000),
  ('Social Butterfly',   'Add 5 friends',                         '🦋', 150, 'friends',         5),
  ('Nutrition Guru',     'Log meals for 14 consecutive days',     '🥗', 200, 'meal_streak',     14),
  ('Power Lifter',       'Log a workout with 100kg+ weight',      '🏋️', 150, 'max_weight',      100),
  ('Marathon Ready',     'Log 42+ minutes of cardio in one session','🏃', 100, 'cardio_min',      42);

-- Workouts for rohit (user_id=1)
INSERT INTO workouts (user_id, name, description, category, duration_min, xp_reward, is_public) VALUES
  (1, 'Morning Push Day',  'Chest, triceps, shoulders',     'strength', 60, 75, TRUE),
  (1, 'Pull Day',          'Back and biceps focused',       'strength', 55, 70, TRUE),
  (1, 'HIIT Cardio Blast', '20-min high intensity intervals','hiit',    20, 60, TRUE),
  (1, 'Leg Day',           'Quads, hamstrings, glutes',     'strength', 70, 80, FALSE),
  (2, 'Yoga Flow',         'Morning flexibility routine',   'flexibility',45,50, TRUE),
  (3, 'Sprint Intervals',  '400m repeats',                  'cardio',   30, 65, TRUE);

-- Exercises for workout 1 (Push Day)
INSERT INTO exercises (workout_id, name, sets, reps, weight_kg, order_index) VALUES
  (1, 'Bench Press',         4, 8,  80.0, 1),
  (1, 'Incline Dumbbell Press', 3, 10, 25.0, 2),
  (1, 'Overhead Press',      3, 10, 50.0, 3),
  (1, 'Lateral Raises',      3, 15, 10.0, 4),
  (1, 'Tricep Dips',         3, 12, NULL, 5);

-- Exercises for workout 2 (Pull Day)
INSERT INTO exercises (workout_id, name, sets, reps, weight_kg, order_index) VALUES
  (2, 'Deadlift',            4, 5,  100.0, 1),
  (2, 'Pull Ups',            4, 8,  NULL,  2),
  (2, 'Barbell Row',         3, 10, 70.0,  3),
  (2, 'Bicep Curls',         3, 12, 15.0,  4),
  (2, 'Face Pulls',          3, 15, 20.0,  5);

-- Workout logs (past 14 days for rohit)
INSERT INTO workout_logs (user_id, workout_id, name, duration_min, calories_burned, xp_earned, completed_at) VALUES
  (1, 1, 'Morning Push Day',  62, 320, 75, NOW() - INTERVAL '0 days'),
  (1, 2, 'Pull Day',          58, 280, 70, NOW() - INTERVAL '2 days'),
  (1, 3, 'HIIT Cardio Blast', 22, 250, 60, NOW() - INTERVAL '4 days'),
  (1, 4, 'Leg Day',           75, 400, 80, NOW() - INTERVAL '5 days'),
  (1, 1, 'Morning Push Day',  60, 315, 75, NOW() - INTERVAL '7 days'),
  (1, 2, 'Pull Day',          55, 270, 70, NOW() - INTERVAL '9 days'),
  (1, 3, 'HIIT Cardio Blast', 20, 230, 60, NOW() - INTERVAL '11 days'),
  (2, 5, 'Yoga Flow',         45, 150, 50, NOW() - INTERVAL '1 day'),
  (3, 6, 'Sprint Intervals',  32, 300, 65, NOW() - INTERVAL '3 days');

-- Meals for rohit today
INSERT INTO meals (user_id, name, meal_type, calories, protein_g, carbs_g, fat_g, logged_at) VALUES
  (1, 'Oatmeal with banana',      'breakfast', 380, 12, 65, 8,  CURRENT_DATE),
  (1, 'Chicken rice bowl',        'lunch',     620, 45, 70, 12, CURRENT_DATE),
  (1, 'Protein shake',            'snack',     200, 30, 15, 4,  CURRENT_DATE),
  (1, 'Grilled salmon + veggies', 'dinner',    550, 42, 25, 22, CURRENT_DATE - 1),
  (1, 'Greek yogurt parfait',     'breakfast', 320, 20, 40, 8,  CURRENT_DATE - 1),
  (2, 'Avocado toast',            'breakfast', 290, 8,  35, 14, CURRENT_DATE),
  (2, 'Salad with tuna',          'lunch',     350, 30, 20, 12, CURRENT_DATE);

-- Recipes
INSERT INTO recipes (user_id, name, description, instructions, prep_min, cook_min, servings, calories_per_serving, protein_g, carbs_g, fat_g, tags, is_public) VALUES
  (1, 'High-Protein Chicken Bowl',
     'Perfect post-workout meal with balanced macros',
     '1. Cook rice\n2. Grill chicken with spices\n3. Add veggies\n4. Top with sauce',
     10, 20, 2, 480, 42, 55, 8, ARRAY['high-protein','meal-prep','post-workout'], TRUE),
  (1, 'Pre-Workout Oatmeal',
     'Quick energy boost before training',
     '1. Cook oats\n2. Add banana and honey\n3. Mix in protein powder',
     5, 5, 1, 380, 18, 62, 7, ARRAY['pre-workout','breakfast','quick'], TRUE),
  (2, 'Tuna Salad',
     'Light and filling lunch option',
     '1. Mix tuna with Greek yogurt\n2. Add veggies\n3. Season and serve',
     10, 0, 1, 280, 32, 15, 9, ARRAY['low-carb','lunch','quick'], TRUE);

-- Grocery items
INSERT INTO grocery_items (user_id, recipe_id, name, quantity, unit, category, is_checked) VALUES
  (1, 1, 'Chicken breast',   500, 'g',      'meat',    FALSE),
  (1, 1, 'Brown rice',       200, 'g',      'grains',  TRUE),
  (1, 1, 'Broccoli',         1,   'head',   'produce', FALSE),
  (1, 2, 'Rolled oats',      100, 'g',      'grains',  TRUE),
  (1, 2, 'Banana',           2,   'pieces', 'produce', FALSE),
  (1, 2, 'Whey protein',     30,  'g',      'other',   FALSE),
  (1, NULL,'Eggs',           12,  'pieces', 'dairy',   FALSE),
  (1, NULL,'Olive oil',      1,   'bottle', 'other',   TRUE);

-- XP logs
INSERT INTO xp_logs (user_id, amount, reason, ref_type, ref_id) VALUES
  (1, 75, 'Completed Morning Push Day', 'workout_log', 1),
  (1, 70, 'Completed Pull Day',         'workout_log', 2),
  (1, 60, 'Completed HIIT Cardio',      'workout_log', 3),
  (1, 80, 'Completed Leg Day',          'workout_log', 4),
  (1, 50, 'Achievement: First Step',    'achievement', 1),
  (1, 100,'Achievement: Week Warrior',  'achievement', 2);

-- User achievements
INSERT INTO user_achievements (user_id, achievement_id) VALUES
  (1, 1), (1, 2), (1, 5),
  (2, 1),
  (3, 1), (3, 2), (3, 3), (3, 5);

-- Friendships
INSERT INTO friendships (requester_id, addressee_id, status) VALUES
  (1, 2, 'accepted'),
  (1, 3, 'accepted'),
  (3, 2, 'accepted');

-- Quick notes
INSERT INTO quick_notes (user_id, content) VALUES
  (1, 'Remember to foam roll after leg day. Increase bench by 2.5kg next session.');
