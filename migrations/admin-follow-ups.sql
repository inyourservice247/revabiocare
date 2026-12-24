ALTER TABLE enquiries
 ADD COLUMN IF NOT EXISTS admin_qty text,
 ADD COLUMN IF NOT EXISTS follow_due jsonb,
 ADD COLUMN IF NOT EXISTS admin_history jsonb NOT NULL DEFAULT '[]',
 ADD COLUMN IF NOT EXISTS admin_revision integer NOT NULL DEFAULT 0,
 DROP CONSTRAINT IF EXISTS enquiries_workflow_status_check,
 ADD CONSTRAINT enquiries_workflow_status_check CHECK (workflow_status IN ('New','Contacted','Follow-up','Quoted','Ordered','Closed'));