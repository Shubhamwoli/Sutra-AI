import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import ErrorBoundary from './components/ErrorBoundary';
import { Layout } from './components/layout/Layout';
import Home from './pages/Home';
import ChatTutor from './pages/ChatTutor';
import CodeExplainer from './pages/CodeExplainer';
import QuizGenerator from './pages/QuizGenerator';
import Summarizer from './pages/Summarizer';
import Flashcards from './pages/Flashcards';
import Translator from './pages/Translator';
import StudyPlan from './pages/StudyPlan';
import ConceptVisualizer from './pages/ConceptVisualizer';
import MockInterview from './pages/MockInterview';
import CourseCreator from './pages/CourseCreator';
import ELI5 from './pages/ELI5';
import SocraticCoach from './pages/SocraticCoach';
import YouTubeSummary from './pages/YouTubeSummary';

import Profile from './pages/Profile';
import Presentation from './pages/Presentation';
import Login from './pages/Login';
import Signup from './pages/Signup';
import RecentGoals from './pages/RecentGoals';
import Settings from './pages/Settings';
import ExploreTools from './pages/ExploreTools';
import Onboarding from './pages/Onboarding';

import LandingPage from './pages/LandingPage';

import SutraFlix from './pages/SutraFlix';
import TalkWithSutra from './pages/TalkWithSutra';
import EssayGrader from './pages/EssayGrader';
import InterviewPractice from './pages/InterviewPractice';
import EnglishPartner from './pages/EnglishPartner';

function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
      <Routes>
        {/* Auth Routes (No Layout) */}
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        {/* Landing Page (No Layout) */}
        <Route path="/" element={<LandingPage />} />

        {/* Onboarding (No Layout) */}
        <Route path="/onboarding" element={<Onboarding />} />

        {/* Main App Routes (With Layout) */}
        <Route element={<Layout />}>
          <Route path="dashboard" element={<Home />} />
          <Route path="chat" element={<ChatTutor />} />
          <Route path="talk-with-sutra" element={<TalkWithSutra />} />
          <Route path="english-partner" element={<EnglishPartner />} />
          <Route path="interview-practice" element={<InterviewPractice />} />
          <Route path="profile" element={<Profile />} />
          <Route path="presentation" element={<Presentation />} />
          <Route path="recent-goals" element={<RecentGoals />} />
          <Route path="settings" element={<Settings />} />
          <Route path="code-explainer" element={<CodeExplainer />} />
          <Route path="quiz" element={<QuizGenerator />} />
          <Route path="summarizer" element={<Summarizer />} />
          <Route path="flashcards" element={<Flashcards />} />
          <Route path="translator" element={<Translator />} />
          <Route path="essay-grader" element={<EssayGrader />} />
          <Route path="study-plan" element={<StudyPlan />} />
          <Route path="visualizer" element={<ConceptVisualizer />} />
          <Route path="interview" element={<MockInterview />} />
          <Route path="eli5" element={<ELI5 />} />
          <Route path="socratic" element={<SocraticCoach />} />
          <Route path="course-creator" element={<CourseCreator />} />
          <Route path="youtube-summary" element={<YouTubeSummary />} />
          <Route path="sutraflix" element={<SutraFlix />} />
          <Route path="explore-tools" element={<ExploreTools />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
    </ErrorBoundary>
  );
}

export default App;
