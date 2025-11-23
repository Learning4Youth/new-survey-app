# Survey Intelligence Platform - Technical Documentation

## Project Overview

**Survey Intelligence Platform** is a web application that enables administrators to create, distribute, and analyze surveys with AI-powered insights. The platform leverages OpenAI API to provide advanced data analysis, pattern recognition, and actionable recommendations based on survey responses.

**Target Users:** Administrative staff conducting surveys and interviews for research, feedback collection, or needs assessment.

**Core Value Proposition:** Transform raw survey data into meaningful insights through AI analysis, reducing manual work and uncovering patterns that might otherwise be missed.

---

## Technology Stack

### Frontend
- **Next.js 14+ (App Router)** - Server-side rendering, routing, and API routes
- **React 18** - UI component library
- **TypeScript** - Type safety and developer experience
- **CSS Modules** - Scoped styling for components

### Backend
- **Next.js API Routes** - RESTful API endpoints
- **Node.js** - Server runtime
- **bcrypt** - Password hashing and authentication

### Database
- **Supabase (PostgreSQL)** - Primary database with built-in authentication
  - Row Level Security (RLS) for data protection
  - Real-time subscriptions (optional for live response tracking)
  - Storage API for file attachments

### AI Integration
- **OpenAI API** - GPT-4 for survey analysis, insights generation, and data interpretation

### Deployment
- **Vercel** - Frontend and API hosting
- **Supabase Cloud** - Database hosting
- **GitHub** - Version control and CI/CD

---

## Core Features

### 1. Authentication & Authorization
- **Admin-only access** - Single role system (expandable to multi-role in future)
- Secure login with hashed passwords (bcrypt)
- Session management with secure cookies
- Protected routes and API endpoints

### 2. Survey Creation & Management
- **Survey Builder**
  - Text-based questions (short answer, long answer, multiple choice, checkboxes, rating scales)
  - Question ordering and numbering
  - Optional/required field configuration
  - Survey title, description, and instructions
  
- **Media Attachments**
  - Image uploads (for context, examples, or visual aids)
  - Document attachments (PDFs, instructions)
  - File storage via Supabase Storage

- **Survey Settings**
  - Public/private status toggle
  - Response limit configuration
  - Start and end dates
  - Anonymous vs. identified responses

### 3. Survey Distribution
- **Public Survey Links**
  - Unique shareable URLs (e.g., `/survey/[survey-id]`)
  - QR code generation for offline distribution
  - Embed code for websites (optional)
  
- **Response Collection**
  - Mobile-responsive survey forms
  - Progress indicators for multi-page surveys
  - Draft saving (optional)
  - Submission confirmation

### 4. Response Management
- **Response Dashboard**
  - Real-time response count
  - Individual response viewing
  - Response filtering and search
  - Export to CSV/Excel
  
- **Data Validation**
  - Input validation on submission
  - Duplicate response detection (optional)
  - Data sanitization for security

### 5. AI-Powered Analysis
- **Automated Insights**
  - Summary statistics generation
  - Sentiment analysis on open-ended responses
  - Theme and pattern identification
  - Key takeaway extraction
  
- **Custom Analysis Queries**
  - Natural language queries to OpenAI (e.g., "What are the main concerns about pricing?")
  - Comparative analysis between demographic segments
  - Trend identification across time periods
  
- **Report Generation**
  - AI-generated summary reports
  - Visualization recommendations
  - Actionable recommendations based on data

### 6. Data Visualization
- **Charts & Graphs**
  - Bar charts for multiple choice questions
  - Pie charts for demographic data
  - Word clouds for text responses
  - Trend lines for time-series data
  
- **Interactive Dashboards**
  - Filter by date range, demographics, or custom fields
  - Drill-down capabilities
  - Export visualizations as images

---

## User Flow

### Admin Journey

```
1. Authentication
   └─> Login with credentials
   └─> Session established
   └─> Redirect to Dashboard

2. Dashboard Overview
   └─> View all surveys (active, draft, completed)
   └─> Quick stats (total responses, active surveys)
   └─> Recent activity feed

3. Create New Survey
   └─> Click "Create Survey"
   └─> Enter survey title and description
   └─> Add questions (drag-and-drop ordering)
   └─> Configure question types and settings
   └─> Add attachments (images, documents)
   └─> Set survey settings (dates, limits, visibility)
   └─> Preview survey
   └─> Publish or save as draft

4. Share Survey
   └─> Copy public survey link
   └─> Generate QR code
   └─> Share via email/social media
   └─> Monitor response count in real-time

5. View & Analyze Responses
   └─> Navigate to survey detail page
   └─> View response statistics
   └─> Browse individual responses
   └─> Request AI analysis
      └─> Select analysis type (summary, sentiment, themes)
      └─> View AI-generated insights
      └─> Ask follow-up questions to AI
   └─> Export data or generate report

6. Manage Surveys
   └─> Edit survey (if no responses or draft)
   └─> Close survey (stop accepting responses)
   └─> Delete survey
   └─> Archive survey
```

### Public Respondent Journey

```
1. Access Survey
   └─> Click on shared link or scan QR code
   └─> View survey introduction page

2. Complete Survey
   └─> Read instructions
   └─> Answer questions (with validation)
   └─> Upload files if required
   └─> Review responses (optional)
   └─> Submit survey

3. Confirmation
   └─> See thank you message
   └─> Optional: View anonymous summary stats
```

---

## Database Schema

### Tables

#### 1. **users**
Stores admin user accounts.

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(255),
  role VARCHAR(50) DEFAULT 'admin',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

#### 2. **surveys**
Main survey metadata.

```sql
CREATE TABLE surveys (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  created_by UUID REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(500) NOT NULL,
  description TEXT,
  status VARCHAR(50) DEFAULT 'draft', -- draft, active, closed, archived
  is_public BOOLEAN DEFAULT false,
  anonymous_responses BOOLEAN DEFAULT true,
  max_responses INTEGER,
  start_date TIMESTAMP,
  end_date TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

#### 3. **questions**
Individual survey questions.

```sql
CREATE TABLE questions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  survey_id UUID REFERENCES surveys(id) ON DELETE CASCADE,
  question_text TEXT NOT NULL,
  question_type VARCHAR(50) NOT NULL, -- text_short, text_long, multiple_choice, checkbox, rating, file_upload
  is_required BOOLEAN DEFAULT false,
  order_index INTEGER NOT NULL,
  options JSONB, -- For multiple choice/checkbox: {"options": ["Option 1", "Option 2"]}
  settings JSONB, -- Additional settings: {"min": 1, "max": 5} for rating
  created_at TIMESTAMP DEFAULT NOW()
);
```

#### 4. **attachments**
Files attached to surveys or questions.

```sql
CREATE TABLE attachments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  survey_id UUID REFERENCES surveys(id) ON DELETE CASCADE,
  question_id UUID REFERENCES questions(id) ON DELETE CASCADE,
  file_name VARCHAR(255) NOT NULL,
  file_path VARCHAR(500) NOT NULL, -- Supabase Storage path
  file_type VARCHAR(100),
  file_size INTEGER,
  uploaded_by UUID REFERENCES users(id),
  created_at TIMESTAMP DEFAULT NOW()
);
```

#### 5. **responses**
Survey response sessions.

```sql
CREATE TABLE responses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  survey_id UUID REFERENCES surveys(id) ON DELETE CASCADE,
  respondent_identifier VARCHAR(255), -- Email or anonymous ID
  ip_address VARCHAR(45),
  user_agent TEXT,
  started_at TIMESTAMP DEFAULT NOW(),
  submitted_at TIMESTAMP,
  is_complete BOOLEAN DEFAULT false,
  metadata JSONB -- Optional: demographic data, source, etc.
);
```

#### 6. **answers**
Individual question answers.

```sql
CREATE TABLE answers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  response_id UUID REFERENCES responses(id) ON DELETE CASCADE,
  question_id UUID REFERENCES questions(id) ON DELETE CASCADE,
  answer_text TEXT,
  answer_data JSONB, -- For complex answers: {"selected": ["Option 1", "Option 3"]}
  file_path VARCHAR(500), -- For file upload questions
  created_at TIMESTAMP DEFAULT NOW()
);
```

#### 7. **ai_analyses**
AI-generated insights and analyses.

```sql
CREATE TABLE ai_analyses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  survey_id UUID REFERENCES surveys(id) ON DELETE CASCADE,
  analysis_type VARCHAR(100) NOT NULL, -- summary, sentiment, themes, custom
  prompt TEXT NOT NULL,
  result JSONB NOT NULL, -- AI response structured data
  result_text TEXT, -- Human-readable AI response
  tokens_used INTEGER,
  model_version VARCHAR(50),
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMP DEFAULT NOW()
);
```

#### 8. **sessions**
User session management (if not using NextAuth).

```sql
CREATE TABLE sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  token VARCHAR(500) UNIQUE NOT NULL,
  expires_at TIMESTAMP NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);
```

### Indexes

```sql
-- Performance optimization
CREATE INDEX idx_surveys_created_by ON surveys(created_by);
CREATE INDEX idx_surveys_status ON surveys(status);
CREATE INDEX idx_questions_survey_id ON questions(survey_id);
CREATE INDEX idx_responses_survey_id ON responses(survey_id);
CREATE INDEX idx_answers_response_id ON answers(response_id);
CREATE INDEX idx_answers_question_id ON answers(question_id);
CREATE INDEX idx_ai_analyses_survey_id ON ai_analyses(survey_id);
CREATE INDEX idx_sessions_token ON sessions(token);
CREATE INDEX idx_sessions_user_id ON sessions(user_id);
```

### Row Level Security (RLS) Policies

```sql
-- Enable RLS on all tables
ALTER TABLE surveys ENABLE ROW LEVEL SECURITY;
ALTER TABLE questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE answers ENABLE ROW LEVEL SECURITY;

-- Admin full access to surveys
CREATE POLICY admin_surveys_all ON surveys
  FOR ALL USING (auth.uid() = created_by);

-- Public read access to active surveys
CREATE POLICY public_surveys_read ON surveys
  FOR SELECT USING (status = 'active' AND is_public = true);

-- Public can insert responses to active surveys
CREATE POLICY public_responses_insert ON responses
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM surveys 
      WHERE id = responses.survey_id 
      AND status = 'active' 
      AND is_public = true
    )
  );

-- Similar policies for questions, answers, etc.
```

---

## API Endpoints

### Authentication
- `POST /api/auth/login` - Admin login
- `POST /api/auth/logout` - Session termination
- `GET /api/auth/session` - Verify current session

### Survey Management
- `GET /api/surveys` - List all surveys (admin)
- `POST /api/surveys` - Create new survey
- `GET /api/surveys/[id]` - Get survey details
- `PUT /api/surveys/[id]` - Update survey
- `DELETE /api/surveys/[id]` - Delete survey
- `POST /api/surveys/[id]/publish` - Change status to active

### Questions
- `POST /api/surveys/[id]/questions` - Add question
- `PUT /api/questions/[id]` - Update question
- `DELETE /api/questions/[id]` - Delete question
- `POST /api/questions/reorder` - Update question order

### Public Survey
- `GET /api/public/surveys/[id]` - Get public survey data
- `POST /api/public/surveys/[id]/responses` - Submit response

### Responses
- `GET /api/surveys/[id]/responses` - List all responses
- `GET /api/responses/[id]` - Get single response details
- `GET /api/surveys/[id]/export` - Export responses as CSV

### AI Analysis
- `POST /api/surveys/[id]/analyze` - Request AI analysis
- `GET /api/surveys/[id]/analyses` - Get past analyses
- `POST /api/ai/query` - Custom AI query about responses

### File Upload
- `POST /api/upload` - Upload attachment
- `DELETE /api/attachments/[id]` - Delete attachment

---

## Security Considerations

1. **Authentication**
   - Passwords hashed with bcrypt (cost factor: 12)
   - Session tokens stored securely with HttpOnly cookies
   - CSRF protection on all POST/PUT/DELETE requests

2. **Authorization**
   - All admin endpoints check for valid session
   - RLS policies prevent unauthorized data access
   - Public endpoints rate-limited to prevent abuse

3. **Input Validation**
   - All user inputs sanitized and validated
   - File uploads restricted by type and size
   - SQL injection protection via parameterized queries

4. **Data Privacy**
   - Anonymous responses don't store PII
   - IP addresses hashed or not stored (configurable)
   - GDPR-compliant data export and deletion

5. **API Security**
   - OpenAI API key stored in environment variables
   - Rate limiting on AI analysis requests
   - Cost monitoring for OpenAI usage

---

## Performance Optimization

1. **Database**
   - Indexed foreign keys and commonly queried fields
   - Connection pooling via Supabase
   - Pagination for large response lists

2. **Frontend**
   - Code splitting with Next.js App Router
   - Image optimization with Next.js Image component
   - Static generation for public survey pages

3. **Caching**
   - Survey metadata cached with SWR or React Query
   - AI analysis results cached to avoid redundant API calls
   - Static assets cached via Vercel CDN

4. **Background Jobs**
   - Large exports processed asynchronously
   - AI analysis queued for batch processing (optional)

---

## Environment Variables

```bash
# Database
DATABASE_URL=postgresql://...
NEXT_PUBLIC_SUPABASE_URL=https://...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...

# Authentication
SESSION_SECRET=random-secret-key
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=another-random-secret

# OpenAI
OPENAI_API_KEY=sk-...
OPENAI_MODEL=gpt-4-turbo-preview

# File Storage
SUPABASE_STORAGE_BUCKET=survey-attachments

# Optional
NEXT_PUBLIC_APP_URL=https://yourdomain.com
SENTRY_DSN=https://...
```

---

## Future Enhancements

1. **Multi-role Support**
   - Survey creators (can only manage their surveys)
   - Analysts (read-only access with analysis tools)
   - Super admins (full system access)

2. **Advanced Question Types**
   - Matrix questions (grid of radio/checkboxes)
   - Ranking questions
   - Date/time pickers
   - Conditional logic (skip logic, branching)

3. **Collaboration Features**
   - Team workspaces
   - Survey templates library
   - Comment threads on responses

4. **Enhanced AI Features**
   - Automatic categorization of open-ended responses
   - Predictive analytics
   - Multi-language support with translation
   - Voice-to-text for audio responses

5. **Integration Options**
   - Webhook notifications for new responses
   - API for third-party integrations
   - Export to Google Sheets, Airtable
   - Integration with CRM systems

---

## Development Workflow

1. **Setup**
   ```bash
   git clone <repository>
   cd survey-intelligence-platform
   pnpm install
   cp .env.example .env.local
   # Configure environment variables
   ```

2. **Database Setup**
   ```bash
   # Run migrations
   npx supabase db push
   # Seed admin user
   npm run seed
   ```

3. **Local Development**
   ```bash
   pnpm dev
   # Access at http://localhost:3000
   ```

4. **Testing**
   ```bash
   # Unit tests
   pnpm test
   # E2E tests
   pnpm test:e2e
   ```

5. **Deployment**
   ```bash
   # Push to main branch
   git push origin main
   # Vercel auto-deploys
   ```

---

## Conclusion

This technical document provides the foundation for building a robust, AI-powered survey platform. The architecture supports rapid development while maintaining scalability, security, and user experience as core principles. The modular design allows for incremental feature additions and easy maintenance as the platform evolves.