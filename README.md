
DesignSight
===========

DesignSight is a full-stack Next.js application for managing projects and images with authentication via Clerk and a MongoDB Atlas backend. This repository includes the source code and deployment setup for Vercel.

🚀 Live Demo
-----------

🔗 [https://designsight.vercel.app](https://design-sight-lovat.vercel.app/)

📂 Project Structure
-------------------

- /pages – Next.js pages
- /public/uploads – Image uploads
- /lib – Database connection utilities
- /modals – Mongoose models
- .env.example – Example environment variables
- README.md – Project documentation
- TODO.md – List of pending tasks and improvements

⚙️ Setup Instructions
--------------------

Local Development

1. Clone the repository:
   git clone https://github.com/yourusername/designsight.git
   cd designsight

2. Install dependencies:
   npm install

3. Create a .env file based on .env.example and fill in your credentials.

4. Run the development server:
   npm run dev

Visit http://localhost:3000 to view the app.

Deployment
----------

This app is deployed on Vercel and connected to MongoDB Atlas.

1. Create a cluster on https://www.mongodb.com/cloud/atlas.
2. Set up a database user and allow network access.
3. Create a project in https://vercel.com/, connect to this GitHub repository.
4. Add environment variables in Vercel’s dashboard as listed in .env.example.
5. Deploy the project.

🔑 Environment Variables
----------------------

See .env.example for a list of required environment variables.

📌 Notes
--------

- Authentication is powered by https://clerk.com/.
- MongoDB Atlas is used for data storage.
- All images are stored in /public/uploads.
- The project includes a TODO.md with pending improvements and known issues.

📄 License
----------

This project is for educational/demo purposes.
