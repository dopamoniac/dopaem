# 🚀 Dopaem - Enterprise SaaS Platform

<p align="center">
  <img src="https://via.placeholder.com/200x200/9F7AEA/FFFFFF?text=Dopaem" alt="Dopaem Logo" width="120">
</p>

<p align="center">
  <strong>AI-Powered Enterprise Platform for Project Management, Team Intelligence & Finance</strong>
</p>

<p align="center">
  <a href="#features">Features</a> •
  <a href="#tech-stack">Tech Stack</a> •
  <a href="#quick-start">Quick Start</a> •
  <a href="#deployment">Deployment</a> •
  <a href="#api-documentation">API</a>
</p>

---

## ✨ Features

### 🎯 Smart Dashboard
- Executive KPIs with real-time updates
- Role-based views for different user types
- Dynamic charts and interactive graphs
- Export to PDF/Excel

### 📊 Project & Task Management
- Kanban, Timeline, and Gantt views
- Task dependencies and recurring tasks
- AI-powered delay detection
- Automatic task reassignment

### 🤖 AI Brain
- Natural language queries
- Predictive analytics
- Project risk assessment
- Team performance insights
- Revenue forecasting

### 💰 Finance & Accounting
- Invoicing with PDF generation
- Expense tracking
- Cashflow analysis
- Multi-currency support

### 👥 Team Intelligence
- Productivity heatmaps
- Workload balancing
- Burnout detection
- Performance ranking

### 🔌 Enterprise Integrations
- Slack, Teams, Gmail, Outlook
- Google Calendar, Zapier
- Webhooks & API access
- Multi-company support

---

## 🛠 Tech Stack

### Backend
- **Framework**: NestJS (Node.js)
- **Database**: PostgreSQL with TypeORM
- **Cache**: Redis
- **Authentication**: JWT + OAuth2
- **Documentation**: Swagger/OpenAPI

### Frontend
- **Framework**: React 18 + TypeScript
- **Styling**: Tailwind CSS
- **Components**: shadcn/ui
- **State Management**: React Query
- **Animations**: Framer Motion

### DevOps
- **Containerization**: Docker + Docker Compose
- **Reverse Proxy**: Nginx
- **CI/CD**: GitHub Actions (configurable)

---

## 🚀 Quick Start

### Prerequisites
- Node.js 20+
- PostgreSQL 16+
- Redis 7+
- Docker (optional)

### Option 1: Docker Deployment (Recommended)

```bash
# Clone the repository
git clone https://github.com/your-org/dopaem.git
cd dopaem

# Copy environment file
cp docker/.env.example docker/.env

# Edit environment variables
nano docker/.env

# Start all services
cd docker
docker-compose up -d

# Access the application
# Frontend: http://localhost:3000
# Backend API: http://localhost:3001
# API Docs: http://localhost:3001/api/docs
```

### Option 2: Manual Setup

#### Backend
```bash
cd backend

# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Edit environment variables
nano .env

# Run database migrations
npm run migration:run

# Start development server
npm run start:dev
```

#### Frontend
```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev

# Access the application at http://localhost:5173
```

---

## 📁 Project Structure

```
dopaem/
├── backend/                 # NestJS Backend
│   ├── src/
│   │   ├── modules/        # Feature modules
│   │   │   ├── auth/       # Authentication
│   │   │   ├── users/      # User management
│   │   │   ├── companies/  # Company/organization
│   │   │   ├── projects/   # Project management
│   │   │   ├── tasks/      # Task management
│   │   │   ├── finance/    # Invoicing & expenses
│   │   │   ├── ai/         # AI Brain module
│   │   │   ├── dashboard/  # Dashboard & analytics
│   │   │   └── ...
│   │   ├── shared/         # Shared utilities
│   │   └── config/         # Configuration files
│   └── ...
├── frontend/               # React Frontend
│   ├── src/
│   │   ├── pages/          # Page components
│   │   ├── components/     # Reusable components
│   │   ├── hooks/          # Custom hooks
│   │   └── lib/            # Utilities
│   └── ...
├── docker/                 # Docker configuration
│   ├── docker-compose.yml
│   ├── Dockerfile.backend
│   ├── Dockerfile.frontend
│   └── nginx.conf
└── docs/                   # Documentation
```

---

## 🔧 Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NODE_ENV` | Environment mode | `development` |
| `PORT` | Backend port | `3001` |
| `DB_HOST` | Database host | `localhost` |
| `DB_PORT` | Database port | `5432` |
| `DB_USERNAME` | Database user | `dopaem` |
| `DB_PASSWORD` | Database password | `dopaem123` |
| `REDIS_HOST` | Redis host | `localhost` |
| `REDIS_PORT` | Redis port | `6379` |
| `JWT_SECRET` | JWT signing secret | - |
| `OPENAI_API_KEY` | OpenAI API key | - |

See `.env.example` for complete configuration options.

---

## 📚 API Documentation

Once the backend is running, access the Swagger documentation at:
```
http://localhost:3001/api/docs
```

### Authentication
All API endpoints (except auth) require a Bearer token:
```
Authorization: Bearer <your-jwt-token>
```

### Key Endpoints

| Endpoint | Description |
|----------|-------------|
| `POST /api/auth/login` | User login |
| `POST /api/auth/register` | User registration |
| `GET /api/dashboard` | Dashboard data |
| `GET /api/projects` | List projects |
| `GET /api/ai/query` | AI natural language query |

---

## 🧪 Testing

```bash
# Backend tests
cd backend
npm run test

# e2e tests
npm run test:e2e

# Test coverage
npm run test:cov
```

---

## 🚢 Deployment

### Production Checklist

- [ ] Change default passwords and secrets
- [ ] Configure SSL certificates
- [ ] Set up monitoring (Prometheus/Grafana)
- [ ] Configure backup strategy
- [ ] Enable rate limiting
- [ ] Set up log aggregation
- [ ] Configure CDN for static assets

### Cloud Deployment

#### AWS
```bash
# Use ECS or EKS for container orchestration
# Use RDS for PostgreSQL
# Use ElastiCache for Redis
# Use S3 for file storage
```

#### DigitalOcean
```bash
# Use App Platform for easy deployment
# Use Managed Databases for PostgreSQL
# Use Managed Redis
```

---

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 💬 Support

- 📧 Email: support@dopaem.com
- 💬 Discord: [Join our community](https://discord.gg/dopaem)
- 📖 Documentation: [docs.dopaem.com](https://docs.dopaem.com)

---

<p align="center">
  Built with ❤️ by the Dopaem Team
</p>
