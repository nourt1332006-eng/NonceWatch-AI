# 🔐 NonceWatch AI

### AI-Powered AES-GCM Nonce Reuse Detection & Cryptographic Security Monitoring

NonceWatch AI is a cybersecurity monitoring platform designed to detect one of the critical risks in AES-GCM encryption: **nonce reuse under the same encryption key**.

The platform monitors encryption operations, identifies potentially dangerous nonce reuse patterns, simulates cryptographic attack scenarios, and provides intelligent security analysis to help developers understand and investigate cryptographic vulnerabilities.

## 🚀 Key Features

- **AES-256-GCM Encryption:** Secure encryption and decryption operations using authenticated encryption.
- **Nonce Reuse Detection:** Monitors encryption operations and detects repeated nonce usage under the same key.
- **Threat Detection:** Classifies detected events based on their security severity.
- **Attack Simulation:** Demonstrates controlled nonce reuse scenarios to help understand cryptographic risks.
- **AI Security Analyst:** Provides intelligent explanations and recommendations using a hybrid rule-based and local AI analysis approach.
- **Security Dashboard:** Displays monitoring statistics, threat summaries, and security insights.
- **Operation Monitoring:** Tracks encryption-related events and analyzes their security context.

## 🧠 How It Works

1. **Encryption:** The user submits data for encryption through the Encryption Lab.
2. **Secure Processing:** The backend performs AES-256-GCM encryption using a fresh key and nonce for normal operations.
3. **Fingerprinting:** A keyed HMAC-SHA256 fingerprint is generated to identify encryption keys without exposing the actual keys.
4. **Monitoring:** The monitoring service records relevant encryption metadata.
5. **Threat Detection:** The detection engine analyzes key fingerprints, nonces, and environments to identify reuse patterns.
6. **Risk Classification:** Events are classified according to their severity, distinguishing controlled simulations from normal-operation security findings.
7. **AI Analysis:** The AI Analyst explains findings and provides remediation recommendations.

## 🛠️ Technology Stack

**Backend**
- Python
- FastAPI
- SQLAlchemy
- SQLite
- Cryptography

**Frontend**
- React
- TypeScript
- Vite
- Tailwind CSS

**AI**
- Ollama
- Qwen 2.5 3B
- Hybrid Rule-Based & AI Analysis

**Development Tools**
- Git & GitHub
- Visual Studio Code
- Node.js

## 🏗️ Project Architecture

The project follows a frontend-backend architecture:

- **Frontend:** Provides the interactive security dashboard and analysis interfaces.
- **Backend API:** Handles encryption operations, monitoring, simulations, and threat detection.
- **Database:** Stores operation and security event records.
- **Detection Engine:** Analyzes cryptographic metadata to identify nonce reuse.
- **AI Analyst:** Generates explanations and security recommendations.

## 📊 Main Modules

| Module | Description |
|---|---|
| Dashboard | Overall security monitoring and statistics |
| Encryption Lab | AES-256-GCM encryption and decryption |
| Attack Simulation | Controlled nonce reuse demonstrations |
| Threat Detection | Detection and classification of security events |
| AI Analyst | Intelligent analysis and remediation guidance |

## 🔒 Security Considerations

- Normal encryption operations generate fresh keys and nonces.
- Key fingerprints are generated using HMAC-SHA256 rather than exposing raw encryption keys.
- The AI analysis workflow is designed to use an allowlisted security payload rather than sending encryption keys, nonces, or plaintext to the AI component.
- Attack simulations are controlled demonstrations and are distinguished from normal operational events.

**Important:** This project is an educational and defensive security monitoring tool. Its detection capabilities should not be considered a replacement for a complete cryptographic security audit.

## 🎯 Project Goal

The goal of NonceWatch AI is to make cryptographic security monitoring more understandable and accessible by combining encryption monitoring, vulnerability detection, controlled attack simulation, and AI-assisted security analysis in one platform.

## 👩‍💻 Author

Developed as a cybersecurity project focused on cryptographic security, vulnerability detection, and AI-assisted threat analysis.

## 📌 Project Status

Developed project – continuously open to improvements and enhancements.
