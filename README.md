# OrderUp POS System

A smart Point of Sale (POS) system for F&B businesses with AI-powered upsell suggestions.
## UI Preview

![OrderUp POS UI](./pos1.png)
![OrderUp POS UI](./pos2.png)
## Features
- Take orders by table number
- Menu display split by Food and Drinks
- Cart management with quantity tracking
- Kitchen view with real-time order status (pending → preparing → completed)
- AI-powered upsell suggestions after each order using Claude AI

## Tech Stack
- Frontend: React + Vite
- Backend: Node.js + Express
- Database: MySQL (MariaDB)
- AI: OPENAI API

## Setup Instructions

### 1. Database
Start MySQL then run SQL setup in backend/server.js

### 2. Backend
cd backend
npm install
node server.js

### 3. Frontend
cd frontend
npm install
npm run dev

## Environment Variables
Create backend/.env and add:
ANTHROPIC_API_KEY=your_key_here

## What I'd Build Next
- Payment processing and bill splitting
- Daily sales dashboard and reports
- Low stock alerts
- Printer integration for kitchen tickets
- Customer loyalty points system

- 
