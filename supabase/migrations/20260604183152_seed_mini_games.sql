/*
  # Seed mini-games for each topic

  1. New Data
    - 3 mini-games per topic (4 topics = 12 games total)
    - Game types: 'budgeting-basics', 'saving-goals', 'smart-spending', 'quiz'
    - Each game has title, description, and order

  2. Topics mapping:
    - "Управление деньгами" → Budget basics games
    - "Экономия и бюджет" → Saving goals games  
    - "Заработок и награды" → Earning games
    - "Умные покупки" → Smart spending games
*/

INSERT INTO mini_games (topic_id, title, description, game_type, "order") VALUES
-- Topic: Управление деньгами
('cad7be73-7158-4a0e-9cff-98153b1247b4', 'Что такое бюджет?', 'Узнай основы управления деньгами', 'budgeting-basics', 1),
('cad7be73-7158-4a0e-9cff-98153b1247b4', 'Доходы и расходы', 'Научись различать доходы и расходы', 'budgeting-basics', 2),
('cad7be73-7158-4a0e-9cff-98153b1247b4', 'Планирование бюджета', 'Составь свой первый бюджет', 'budgeting-basics', 3),

-- Topic: Экономия и бюджет
('f2dd2efc-cedd-4ff0-a250-17f5d6c9e180', 'Цели сбережений', 'Научись ставить финансовые цели', 'saving-goals', 1),
('f2dd2efc-cedd-4ff0-a250-17f5d6c9e180', 'Копилка мечты', 'Узнай как копить на мечту', 'saving-goals', 2),
('f2dd2efc-cedd-4ff0-a250-17f5d6c9e180', 'Правило 10%', 'Откладывай часть каждого дохода', 'saving-goals', 3),

-- Topic: Заработок и награды
('78f4422f-951c-474e-8d24-8e462660be28', 'Как зарабатывать', 'Узнай способы заработка', 'smart-spending', 1),
('78f4422f-951c-474e-8d24-8e462660be28', 'Награды за труд', 'Труд приносит награды', 'smart-spending', 2),
('78f4422f-951c-474e-8d24-8e462660be28', 'Звёздочки и монеты', 'Собирай звёздочки за успехи', 'smart-spending', 3),

-- Topic: Умные покупки
('f6086fb8-19a2-4abf-95ab-4167921fdba4', 'Нужное и желаемое', 'Различай нужное от желаемого', 'smart-spending', 1),
('f6086fb8-19a2-4abf-95ab-4167921fdba4', 'Сравнение цен', 'Научись сравнивать цены', 'smart-spending', 2),
('f6086fb8-19a2-4abf-95ab-4167921fdba4', 'Умный покупатель', 'Стань умным покупателем', 'smart-spending', 3);
