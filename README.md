# 🏙️ Praje Power (Local Lens)

> **A Smart Civic Issue Reporting & Resolution Platform empowering citizens to build a better Bengaluru.**

![Project Banner](https://via.placeholder.com/1000x300?text=Praje+Power+Dashboard+Preview)
*(Replace this link with an actual screenshot of your dashboard later)*

## 📖 Overview

**Praje Power** is a full-stack web application designed to bridge the gap between citizens and municipal authorities (like BBMP/BESCOM). It addresses the critical disconnect in urban infrastructure management by providing a transparent, AI-verified channel for reporting issues.

Focusing on **Bengaluru**, the platform allows users to report potholes, broken streetlights, and garbage dumps using their mobile devices. The system uses client-side AI to verify reports instantly and provides authorities with a real-time, map-based dashboard to track and resolve them.

## 🚀 Key Features

### 👤 For Citizens (Reporters)
* **AI-Powered Verification:** Integrated **TensorFlow.js** model automatically detects if a photo contains a valid issue (e.g., a pothole) before submission, reducing spam.
* **Geolocation Tagging:** Automatically captures accurate Latitude/Longitude to help maintenance crews locate the exact spot.
* **Real-time Status:** Users can track the status of their reported issues (New → In Progress → Resolved).

### 👮 For Authorities (Admins)
* **Live Dashboard:** A real-time command center powered by **Supabase Realtime** that updates instantly when a new report comes in.
* **Data Visualization:** Interactive Pie Charts to visualize the ratio of Pending vs. Resolved cases.
* **Map Integration:** Direct "View on Map" links to navigate to the issue location.
* **Role-Based Access:** Secure login ensures only authorized officials can update issue statuses.

## 🛠️ Tech Stack

### **Frontend**
* **React.js (Vite):** Fast, modern UI library.
* **TypeScript:** For type-safe, robust code.
* **Tailwind CSS:** For responsive, mobile-first styling.
* **Recharts:** For dashboard data visualization.

### **Backend & Database**
* **Supabase:** The open-source Firebase alternative.
    * **Auth:** Secure user management & Row Level Security (RLS).
    * **PostgreSQL:** Relational database for structured data.
    * **Storage:** Secure bucket for storing evidence photos.
    * **Realtime:** Websockets for live dashboard updates.

### **Machine Learning**
* **TensorFlow.js:** Custom Keras model running client-side for image classification.
```bash
git clone [https://github.com/ASHLESH2003/PrajePower.git](https://github.com/ASHLESH2003/PrajePower.git)
cd PrajePower
