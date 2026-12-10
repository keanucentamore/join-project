-- Dummy tasks for Join (base data set for the board, one or more per column)
-- Contacts are looked up by name, because their ids differ between databases.
insert into tasks (title, description, due_date, priority, category, status, assigned_to, subtasks) values
    (
        'Kochwelt Page & Recipe Recommender',
        'Build start page with recipe recommendation.',
        '2027-01-15',
        'medium',
        'user-story',
        'todo',
        array(select id from contacts where name in ('Anton Mayer', 'Emmanuel Mauer', 'Marcel Bauer')),
        '[{"title": "Implement recipe recommendation", "done": false}, {"title": "Start page layout", "done": false}]'
    ),
    (
        'CSS Architecture Planning',
        'Define CSS naming conventions and structure.',
        '2027-01-20',
        'urgent',
        'technical-task',
        'todo',
        array(select id from contacts where name in ('Sofia Müller', 'Benedikt Ziegler')),
        '[]'
    ),
    (
        'Implement Contact Form',
        'Create a form to add and edit contacts with validation.',
        '2026-12-22',
        'urgent',
        'user-story',
        'in-progress',
        array(select id from contacts where name in ('Eva Fischer', 'Anja Schulz')),
        '[{"title": "Build form layout", "done": true}, {"title": "Add validation", "done": true}, {"title": "Save contact in Supabase", "done": false}]'
    ),
    (
        'HTML Base Template Creation',
        'Create reusable HTML base templates for all pages.',
        '2027-01-08',
        'low',
        'technical-task',
        'await-feedback',
        array(select id from contacts where name in ('David Eisenberg', 'Benedikt Ziegler', 'Anja Schulz')),
        '[{"title": "Header and sidebar", "done": true}, {"title": "Footer with legal links", "done": false}]'
    ),
    (
        'Daily Kochwelt Recipe',
        'Implement daily recipe and portion calculator.',
        '2027-02-05',
        'medium',
        'user-story',
        'done',
        array(select id from contacts where name in ('Eva Fischer', 'Anja Schulz', 'Lukas Wagner')),
        '[{"title": "Daily recipe", "done": true}, {"title": "Portion calculator", "done": true}]'
    );
