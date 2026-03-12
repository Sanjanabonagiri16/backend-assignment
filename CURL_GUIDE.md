# API Testing Guide (cURL)

Use these commands to test the AI Hiring Pipeline endpoints. Ensure the backend is running on `http://localhost:3000`.

### 1. Candidate Application (Task 1 & 2)
Submit a new application. This triggers the AI Screen automatically.

```bash
curl -X POST http://localhost:3000/api/applications/apply \
-H "Content-Type: application/json" \
-d '{
  "name": "John Doe",
  "phone": "+1234567890",
  "skills": "Python, Node.js, ML systems",
  "yearsOfExperience": 5,
  "location": "Remote",
  "pitch": "I have extensive experience building scalable backend systems and integrating machine learning models into production APIs.",
  "roleId": "backend-engineer"
}'
```

### 2. Recruiter Dashboard: Get Candidates by Role (Task 3)
Get all candidates for the "Backend Engineer" role, grouped by bucket.

```bash
curl -X GET http://localhost:3000/api/dashboard/role/backend-engineer
```

### 3. Recruiter Dashboard: Manual Override (Task 3)
Override a decision (replace `1` with the actual `applicationId`).

```bash
curl -X POST http://localhost:3000/api/dashboard/override \
-H "Content-Type: application/json" \
-d '{
  "applicationId": 1,
  "targetBucket": "Advance",
  "reason": "Exemplary portfolio projects outweigh the lower experience score."
}'
```

### 4. Candidate History (Task 2 & 3)
Get full history and audit log for a candidate by phone.

```bash
curl -X GET http://localhost:3000/api/dashboard/candidate/%2B1234567890
```

### 5. Application Audit History (Traceability)
Get detailed stage transitions for a specific application.

```bash
curl -X GET http://localhost:3000/api/applications/1/history
```

### 6. List All Roles
```bash
curl -X GET http://localhost:3000/api/dashboard/roles
```
