-- Dopaem Database Seed Data

-- Insert demo users
INSERT INTO users (id, email, password, first_name, last_name, role, status, email_verified, notification_preferences, preferences) VALUES
('11111111-1111-1111-1111-111111111111', 'admin@dopaem.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewKyNiAYMyzJ/I1m', 'Admin', 'User', 'super_admin', 'active', true, 
 '{"email": true, "push": true, "sms": false, "dailyDigest": true, "weeklyReport": true, "taskAssigned": true, "taskDue": true, "projectUpdates": true, "mentions": true}',
 '{"theme": "auto", "sidebarCollapsed": false, "dashboardLayout": "default", "dateFormat": "MM/DD/YYYY", "timeFormat": "12h"}'),

('22222222-2222-2222-2222-222222222222', 'john@acme.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewKyNiAYMyzJ/I1m', 'John', 'Doe', 'company_admin', 'active', true,
 '{"email": true, "push": true, "sms": false, "dailyDigest": true, "weeklyReport": true, "taskAssigned": true, "taskDue": true, "projectUpdates": true, "mentions": true}',
 '{"theme": "light", "sidebarCollapsed": false, "dashboardLayout": "default", "dateFormat": "MM/DD/YYYY", "timeFormat": "12h"}'),

('33333333-3333-3333-3333-333333333333', 'jane@acme.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewKyNiAYMyzJ/I1m', 'Jane', 'Smith', 'manager', 'active', true,
 '{"email": true, "push": true, "sms": true, "dailyDigest": true, "weeklyReport": true, "taskAssigned": true, "taskDue": true, "projectUpdates": true, "mentions": true}',
 '{"theme": "dark", "sidebarCollapsed": true, "dashboardLayout": "compact", "dateFormat": "DD/MM/YYYY", "timeFormat": "24h"}'),

('44444444-4444-4444-4444-444444444444', 'mike@acme.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewKyNiAYMyzJ/I1m', 'Mike', 'Johnson', 'member', 'active', true,
 '{"email": true, "push": false, "sms": false, "dailyDigest": false, "weeklyReport": true, "taskAssigned": true, "taskDue": true, "projectUpdates": false, "mentions": true}',
 '{"theme": "auto", "sidebarCollapsed": false, "dashboardLayout": "default", "dateFormat": "MM/DD/YYYY", "timeFormat": "12h"}'),

('55555555-5555-5555-5555-555555555555', 'sarah@acme.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewKyNiAYMyzJ/I1m', 'Sarah', 'Wilson', 'member', 'active', true,
 '{"email": true, "push": true, "sms": false, "dailyDigest": true, "weeklyReport": true, "taskAssigned": true, "taskDue": true, "projectUpdates": true, "mentions": true}',
 '{"theme": "light", "sidebarCollapsed": false, "dashboardLayout": "default", "dateFormat": "YYYY-MM-DD", "timeFormat": "24h"}');

-- Insert demo company
INSERT INTO companies (id, name, slug, description, industry, size, email, phone, status, plan, settings, limits) VALUES
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Acme Corporation', 'acme-corp', 'Leading technology solutions provider', 'Technology', '11-50', 'contact@acme.com', '+1-555-0123', 'active', 'professional',
 '{"timezone": "America/New_York", "currency": "USD", "dateFormat": "MM/DD/YYYY", "weekStartsOn": 0, "workingHours": {"start": "09:00", "end": "17:00"}, "workingDays": [1, 2, 3, 4, 5], "defaultProjectView": "kanban", "enableTimeTracking": true, "enableInvoicing": true, "enableHRM": true, "enableAI": true}',
 '{"maxUsers": 50, "maxProjects": 25, "maxStorage": 10737418240, "maxApiCalls": 100000}');

-- Insert company members
INSERT INTO company_members (company_id, user_id, role, status, department, job_title, joined_at) VALUES
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '22222222-2222-2222-2222-222222222222', 'company_admin', 'active', 'Executive', 'CEO', NOW()),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '33333333-3333-3333-3333-333333333333', 'manager', 'active', 'Engineering', 'Engineering Manager', NOW()),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '44444444-4444-4444-4444-444444444444', 'member', 'active', 'Engineering', 'Senior Developer', NOW()),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '55555555-5555-5555-5555-555555555555', 'member', 'active', 'Design', 'UI/UX Designer', NOW());

-- Update user default company
UPDATE users SET default_company_id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa' 
WHERE id IN ('22222222-2222-2222-2222-222222222222', '33333333-3333-3333-3333-333333333333', '44444444-4444-4444-4444-444444444444', '55555555-5555-5555-5555-555555555555');

-- Insert demo projects
INSERT INTO projects (id, company_id, name, description, code, status, priority, start_date, end_date, budget, estimated_hours, progress, color, client_name, client_email, settings) VALUES
('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Website Redesign', 'Complete overhaul of company website with modern design', 'WEB-001', 'active', 'high', '2024-01-01', '2024-02-15', 50000, 200, 75, '#9F7AEA', 'External Client', 'client@example.com',
 '{"enableTimeTracking": true, "enableMilestones": true, "enableDependencies": true, "enableRecurringTasks": false, "workingDays": [1, 2, 3, 4, 5], "workingHours": {"start": "09:00", "end": "17:00"}}'),

('cccccccc-cccc-cccc-cccc-cccccccccccc', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Mobile App v2.0', 'Next version of mobile application with new features', 'APP-002', 'active', 'high', '2024-01-15', '2024-03-01', 75000, 300, 45, '#14B8A6', 'Internal', 'internal@acme.com',
 '{"enableTimeTracking": true, "enableMilestones": true, "enableDependencies": true, "enableRecurringTasks": true, "workingDays": [1, 2, 3, 4, 5], "workingHours": {"start": "09:00", "end": "17:00"}}'),

('dddddddd-dddd-dddd-dddd-dddddddddddd', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Marketing Campaign', 'Q1 2024 marketing campaign launch', 'MKT-003', 'in_review', 'medium', '2024-01-01', '2024-02-10', 25000, 100, 90, '#F59E0B', 'Marketing Dept', 'marketing@acme.com',
 '{"enableTimeTracking": true, "enableMilestones": false, "enableDependencies": false, "enableRecurringTasks": false, "workingDays": [1, 2, 3, 4, 5], "workingHours": {"start": "09:00", "end": "17:00"}}'),

('eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'API Integration', 'Integration with third-party APIs', 'API-004', 'planning', 'low', '2024-02-01', '2024-03-15', 30000, 150, 30, '#6366F1', 'Product Team', 'product@acme.com',
 '{"enableTimeTracking": true, "enableMilestones": true, "enableDependencies": true, "enableRecurringTasks": false, "workingDays": [1, 2, 3, 4, 5], "workingHours": {"start": "09:00", "end": "17:00"}}');

-- Insert project members
INSERT INTO project_members (project_id, user_id, role, hourly_rate) VALUES
('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '22222222-2222-2222-2222-222222222222', 'owner', 150),
('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '33333333-3333-3333-3333-333333333333', 'manager', 120),
('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '44444444-4444-4444-4444-444444444444', 'member', 100),
('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '55555555-5555-5555-5555-555555555555', 'member', 90),
('cccccccc-cccc-cccc-cccc-cccccccccccc', '22222222-2222-2222-2222-222222222222', 'owner', 150),
('cccccccc-cccc-cccc-cccc-cccccccccccc', '33333333-3333-3333-3333-333333333333', 'manager', 120),
('cccccccc-cccc-cccc-cccc-cccccccccccc', '44444444-4444-4444-4444-444444444444', 'member', 100),
('dddddddd-dddd-dddd-dddd-dddddddddddd', '33333333-3333-3333-3333-333333333333', 'owner', 120),
('dddddddd-dddd-dddd-dddd-dddddddddddd', '55555555-5555-5555-5555-555555555555', 'member', 90);

-- Insert demo tasks
INSERT INTO tasks (id, project_id, title, description, type, status, priority, assignee_id, created_by, due_date, estimated_hours, story_points, position, tags) VALUES
('f0000000-0000-0000-0000-000000000001', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'Design homepage mockups', 'Create Figma mockups for new homepage design', 'task', 'done', 'high', '55555555-5555-5555-5555-555555555555', '33333333-3333-3333-3333-333333333333', '2024-01-15', 16, 5, 1, ARRAY['design', 'homepage']),
('f0000000-0000-0000-0000-000000000002', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'Implement responsive navigation', 'Build responsive nav component with mobile menu', 'task', 'in_progress', 'high', '44444444-4444-4444-4444-444444444444', '33333333-3333-3333-3333-333333333333', '2024-01-25', 12, 3, 2, ARRAY['frontend', 'navigation']),
('f0000000-0000-0000-0000-000000000003', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'Set up CI/CD pipeline', 'Configure GitHub Actions for automated deployments', 'task', 'todo', 'medium', '44444444-4444-4444-4444-444444444444', '33333333-3333-3333-3333-333333333333', '2024-02-01', 8, 2, 3, ARRAY['devops', 'ci/cd']),
('f0000000-0000-0000-0000-000000000004', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'Write content for about page', 'Create compelling copy for the about us section', 'task', 'todo', 'low', '55555555-5555-5555-5555-555555555555', '22222222-2222-2222-2222-222222222222', '2024-02-05', 6, 2, 4, ARRAY['content', 'copywriting']),
('f0000000-0000-0000-0000-000000000005', 'cccccccc-cccc-cccc-cccc-cccccccccccc', 'Design new app icon', 'Create app icon for v2.0 release', 'task', 'in_review', 'medium', '55555555-5555-5555-5555-555555555555', '33333333-3333-3333-3333-333333333333', '2024-01-30', 8, 2, 1, ARRAY['design', 'icon']),
('f0000000-0000-0000-0000-000000000006', 'cccccccc-cccc-cccc-cccc-cccccccccccc', 'Implement push notifications', 'Add Firebase push notification support', 'feature', 'in_progress', 'high', '44444444-4444-4444-4444-444444444444', '33333333-3333-3333-3333-333333333333', '2024-02-10', 24, 8, 2, ARRAY['mobile', 'firebase']),
('f0000000-0000-0000-0000-000000000007', 'cccccccc-cccc-cccc-cccc-cccccccccccc', 'Optimize app performance', 'Reduce bundle size and improve load times', 'improvement', 'backlog', 'medium', '44444444-4444-4444-4444-444444444444', '33333333-3333-3333-3333-333333333333', '2024-02-20', 16, 5, 3, ARRAY['performance', 'optimization']),
('f0000000-0000-0000-0000-000000000008', 'dddddddd-dddd-dddd-dddd-dddddddddddd', 'Create social media assets', 'Design graphics for Instagram, Twitter, LinkedIn', 'task', 'in_progress', 'high', '55555555-5555-5555-5555-555555555555', '33333333-3333-3333-3333-333333333333', '2024-02-05', 20, 5, 1, ARRAY['design', 'social-media']),
('f0000000-0000-0000-0000-000000000009', 'dddddddd-dddd-dddd-dddd-dddddddddddd', 'Write blog post series', 'Create 3-part blog series about product launch', 'task', 'todo', 'medium', '22222222-2222-2222-2222-222222222222', '33333333-3333-3333-3333-333333333333', '2024-02-08', 12, 3, 2, ARRAY['content', 'blog']);

-- Insert demo invoices
INSERT INTO invoices (id, company_id, invoice_number, client_name, client_email, status, issue_date, due_date, currency, subtotal, tax_rate, tax_amount, total_amount, amount_due, items, notes, created_by) VALUES
('i0000000-0000-0000-0000-000000000001', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'INV-202401-0001', 'Tech Solutions Inc', 'billing@techsolutions.com', 'paid', '2024-01-01', '2024-01-31', 'USD', 5000.00, 10, 500.00, 5500.00, 0, 
'[{"id": "1", "description": "Website Development", "quantity": 1, "unitPrice": 5000, "amount": 5000}]',
'Thank you for your business!', '22222222-2222-2222-2222-222222222222'),

('i0000000-0000-0000-0000-000000000002', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'INV-202401-0002', 'Digital Marketing Co', 'payments@digitalmarketing.com', 'sent', '2024-01-15', '2024-02-15', 'USD', 3000.00, 10, 300.00, 3300.00, 3300.00,
'[{"id": "1", "description": "Q1 Marketing Services", "quantity": 1, "unitPrice": 3000, "amount": 3000}]',
'Payment due within 30 days', '22222222-2222-2222-2222-222222222222'),

('i0000000-0000-0000-0000-000000000003', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'INV-202402-0001', 'StartupXYZ', 'finance@startupxyz.com', 'draft', '2024-02-01', '2024-03-01', 'USD', 8000.00, 10, 800.00, 8800.00, 8800.00,
'[{"id": "1", "description": "Mobile App Development", "quantity": 1, "unitPrice": 8000, "amount": 8000}]',
'', '22222222-2222-2222-2222-222222222222');

-- Insert demo expenses
INSERT INTO expenses (id, company_id, description, category, amount, currency, date, status, submitted_by, notes) VALUES
('e0000000-0000-0000-0000-000000000001', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'AWS Hosting - January 2024', 'software', 450.00, 'USD', '2024-01-31', 'approved', '33333333-3333-3333-3333-333333333333', 'Monthly AWS bill'),
('e0000000-0000-0000-0000-000000000002', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Team lunch - Project kickoff', 'meals', 125.50, 'USD', '2024-01-15', 'approved', '44444444-4444-4444-4444-444444444444', 'Team building event'),
('e0000000-0000-0000-0000-000000000003', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Figma subscription', 'software', 144.00, 'USD', '2024-01-01', 'approved', '55555555-5555-5555-5555-555555555555', 'Annual design tool subscription'),
('e0000000-0000-0000-0000-000000000004', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Office supplies', 'office', 89.99, 'USD', '2024-02-01', 'pending', '44444444-4444-4444-4444-444444444444', 'Printer paper, pens, notebooks');

-- Update expense approvals
UPDATE expenses SET approved_by = '22222222-2222-2222-2222-222222222222', approved_at = NOW() WHERE status = 'approved';
