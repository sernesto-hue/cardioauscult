# CardioAuscult — Simulateur d'auscultation cardiaque

Logiciel d'entraînement à l'auscultation cardiaque : reconnaissance acoustique des souffles pathologiques, localisation anatomique des foyers et phonocardiogramme en temps réel. Destiné à la révision et à l'apprentissage, pas à l'examen d'un patient réel.

*English: Cardiac auscultation training app with murmur recognition, anatomical foci and a real-time phonocardiogram.*

## Lancer l'application en local

Prérequis : Node.js.

1. Installer les dépendances : `npm install`
2. Copier `.env.example` vers `.env.local`, puis renseigner `GEMINI_API_KEY` (clé API Gemini, sans la commettre dans Git)
3. Lancer l'application : `npm run dev` (le serveur de développement s'ouvre sur le port 3000)

Construit avec Google AI Studio.

⚠️ Outil pédagogique et d'aide à la révision, pas un dispositif médical ; ne remplace pas le jugement clinique.

Auteur : Dr Ernesto Sanchez-Diez, médecin du travail.
