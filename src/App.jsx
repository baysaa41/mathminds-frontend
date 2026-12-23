// src/App.jsx

import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import 'bootstrap-icons/font/bootstrap-icons.css';


// Critical components - loaded immediately
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import PublicOrAppLayout from './components/PublicOrAppLayout';
import AdminRoute from './components/AdminRoute';
import LoadingState from './components/common/LoadingState';

// Lazy-loaded page components
const Feed = lazy(() => import('./components/Feed'));
const HomeRedirect = lazy(() => import('./components/HomeRedirect.jsx'));
const OnboardingPage = lazy(() => import('./pages/OnboardingPage.jsx'));
const MyDayPage = lazy(() => import('./pages/MyDayPage.jsx'));
const TeacherDashboardPage = lazy(() => import('./pages/TeacherDashboardPage.jsx'));
const TeacherStudentReportPage = lazy(() => import('./pages/TeacherStudentReportPage.jsx'));
const TeacherDailyProblemsPage = lazy(() => import('./pages/TeacherDailyProblemsPage.jsx'));
const ParentDashboardPage = lazy(() => import('./pages/ParentDashboardPage.jsx'));
const BookmarksPage = lazy(() => import('./pages/BookmarksPage.jsx'));
const NotificationsPage = lazy(() => import('./pages/NotificationsPage.jsx'));
const MessagesPage = lazy(() => import('./pages/MessagesPage.jsx'));
const ConversationViewPage = lazy(() => import('./pages/ConversationViewPage.jsx'));

// Articles
const ArticleDetailPage = lazy(() => import('./pages/ArticleDetailPage.jsx'));
const ArticleEditPage = lazy(() => import('./pages/ArticleEditPage.jsx'));
const ArticlesBrowsePage = lazy(() => import('./pages/ArticlesBrowsePage.jsx'));

// Posts
const PostDetailPage = lazy(() => import('./pages/PostDetailPage.jsx'));

// AI Solver
const SolverPage = lazy(() => import('./pages/SolverPage.jsx'));
const AISolverPage = lazy(() => import('./pages/AISolverPage.jsx'));

// AI Chat

// Problems
const ProblemDetailPage = lazy(() => import('./pages/ProblemDetailPage.jsx'));
const ProblemEditPage = lazy(() => import('./pages/ProblemEditPage.jsx'));
const ProblemsBrowsePage = lazy(() => import('./pages/ProblemsBrowsePage.jsx'));
const SolutionEditPage = lazy(() => import('./pages/SolutionEditPage.jsx'));

// Formulas
const FormulasBrowsePage = lazy(() => import('./pages/FormulasBrowsePage.jsx'));
const FormulaEditPage = lazy(() => import('./pages/FormulaEditPage.jsx'));
const FormulaDetailPage = lazy(() => import('./pages/FormulaDetailPage.jsx'));
const LaTeXExamplesPage = lazy(() => import('./pages/LaTeXExamplesPage.jsx'));

// Quizzes
const QuizzesBrowsePage = lazy(() => import('./pages/QuizzesBrowsePage.jsx'));
const ContentBrowsePage = lazy(() => import('./pages/ContentBrowsePage.jsx'));
const QuizDetailPage = lazy(() => import('./pages/QuizDetailPage.jsx'));
const QuizEditPage = lazy(() => import('./pages/QuizEditPage.jsx'));
const QuizTakePage = lazy(() => import('./pages/QuizTakePage.jsx'));
const QuizResultPage = lazy(() => import('./pages/QuizResultPage.jsx'));
const QuizStudentAnswersPage = lazy(() => import('./pages/QuizStudentAnswersPage.jsx'));
const QuizLeaderboardPage = lazy(() => import('./pages/QuizLeaderboardPage.jsx'));
const QuizGenerateCurriculumPage = lazy(() => import('./pages/QuizGenerateCurriculumPage.jsx'));
const ProgramDetailPage = lazy(() => import('./pages/ProgramDetailPage.jsx'));
const TopicLearnPage = lazy(() => import('./pages/TopicLearnPage.jsx'));

// Profile
const ProfilePage = lazy(() => import('./pages/ProfilePage.jsx'));
const MyProfileRedirect = lazy(() => import('./pages/MyProfileRedirect.jsx'));
const ProfileEditPage = lazy(() => import('./pages/ProfileEditPage.jsx'));
const FollowersPage = lazy(() => import('./pages/FollowersPage.jsx'));
const FollowingPage = lazy(() => import('./pages/FollowingPage.jsx'));
const SuggestedUsersPage = lazy(() => import('./pages/SuggestedUsersPage.jsx'));

// Coins
const CoinTransferPage = lazy(() => import('./pages/CoinTransferPage.jsx'));

// Clubs
const ClubsRoutes = lazy(() => import('./routes/ClubsRoutes.jsx'));
const ClubsBrowsePage = lazy(() => import('./pages/ClubsBrowsePage.jsx'));
const TeacherInvitationsPage = lazy(() => import('./pages/TeacherInvitationsPage.jsx'));

// Auth & Public
const LoginPage = lazy(() => import('./pages/LoginPage.jsx'));
const RegisterPage = lazy(() => import('./pages/RegisterPage.jsx'));
const PasswordResetRequestPage = lazy(() => import('./pages/PasswordResetRequestPage.jsx'));
const PasswordResetConfirmPage = lazy(() => import('./pages/PasswordResetConfirmPage.jsx'));
const CallbackPage = lazy(() => import('./pages/CallbackPage'));
const BoardSsoPage = lazy(() => import('./pages/BoardSsoPage.jsx'));
const BoardLogoutPage = lazy(() => import('./pages/BoardLogoutPage.jsx'));
const HomePage = lazy(() => import('./pages/HomePage'));

// Info Pages
const InfoPage = lazy(() => import('./pages/InfoPage.jsx'));
const AboutPage = lazy(() => import('./pages/AboutPage.jsx'));
const EfficiencyReportPage = lazy(() => import('./pages/EfficiencyReportPage.jsx'));
const TopTeachersPage = lazy(() => import('./pages/TopTeachersPage.jsx'));
const TeacherEditPage = lazy(() => import('./pages/TeacherEditPage.jsx'));
const Nomads360Page = lazy(() => import('./pages/Nomads360Page.jsx'));
const TermsPage = lazy(() => import('./pages/TermsPage.jsx'));
const PrivacyPage = lazy(() => import('./pages/PrivacyPage.jsx'));
const MembershipGuidePage = lazy(() => import('./pages/MembershipGuidePage.jsx'));
const AIGuidePage = lazy(() => import('./pages/AIGuidePage.jsx'));
const GuidePage = lazy(() => import('./pages/GuidePage.jsx'));

// Admin
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const AIConversationsPage = lazy(() => import('./pages/AIConversationsPage.jsx'));
const AdminConversationPage = lazy(() => import('./pages/AdminConversationPage.jsx'));
const ReportsPage = lazy(() => import('./pages/ReportsPage.jsx'));
const MMOImportPage = lazy(() => import('./pages/MMOImportPage.jsx'));
const DocImportPage = lazy(() => import('./pages/DocImportPage.jsx'));
const AllUsersPage = lazy(() => import('./pages/AllUsersPage.jsx'));
const SalesStatsPage = lazy(() => import('./pages/SalesStatsPage.jsx'));
const CurriculumAdminPage = lazy(() => import('./pages/CurriculumAdminPage.jsx'));
const DjangoCommandsPage = lazy(() => import('./pages/DjangoCommandsPage.jsx'));
const AIModelsPage = lazy(() => import('./pages/AIModelsPage.jsx'));
const AILearningSystemPage = lazy(() => import('./pages/AILearningSystemPage.jsx'));
const AlgorithmsPage = lazy(() => import('./pages/AlgorithmsPage.jsx'));
const SystemSettingsPage = lazy(() => import('./pages/SystemSettingsPage.jsx'));
const MathTermsPage = lazy(() => import('./pages/MathTermsPage.jsx'));
const AITeachersAdminPage = lazy(() => import('./pages/AITeachersAdminPage.jsx'));
const EECResultsPage = lazy(() => import('./pages/EECResultsPage.jsx'));
const EECStatsPage = lazy(() => import('./pages/EECStatsPage.jsx'));
const EeshJishigAdminPage = lazy(() => import('./pages/EeshJishigAdminPage.jsx'));
const EeshJishigSummaryPage = lazy(() => import('./pages/EeshJishigSummaryPage.jsx'));
const BookProblemsAdminPage = lazy(() => import('./pages/BookProblemsAdminPage.jsx'));
const QualityAuditReviewPage = lazy(() => import('./pages/QualityAuditReviewPage.jsx'));

// Email Campaigns
const EmailCampaignsPage = lazy(() => import('./pages/EmailCampaignsPage.jsx'));
const EmailCampaignCreatePage = lazy(() => import('./pages/EmailCampaignCreatePage.jsx'));
const EmailCampaignDetailPage = lazy(() => import('./pages/EmailCampaignDetailPage.jsx'));

// Products
const StoreLayout = lazy(() => import('./pages/StoreLayout.jsx'));
const ProductListPage = lazy(() => import('./pages/ProductListPage.jsx'));
const ProductDetailPage = lazy(() => import('./pages/ProductDetailPage.jsx'));
const CartPage = lazy(() => import('./pages/CartPage.jsx'));
const OlympiadsPage = lazy(() => import('./pages/OlympiadsPage.jsx'));
const ClassroomPostersPage = lazy(() => import('./pages/ClassroomPostersPage.jsx'));
const OlympiadDetailPage = lazy(() => import('./pages/OlympiadDetailPage.jsx'));
const ContestLoginPage = lazy(() => import('./pages/ContestLoginPage.jsx'));
const OlympiadRosterPage = lazy(() => import('./pages/OlympiadRosterPage.jsx'));
const OlympiadSheetGuidePage = lazy(() => import('./pages/OlympiadSheetGuidePage.jsx'));
const OlympiadsAdminListPage = lazy(() => import('./pages/OlympiadsAdminListPage.jsx'));
const OlympiadFormPage = lazy(() => import('./pages/OlympiadFormPage.jsx'));
const OlympiadAdminPage = lazy(() => import('./pages/OlympiadAdminPage.jsx'));
const OlympiadGradingPage = lazy(() => import('./pages/OlympiadGradingPage.jsx'));
const OlympiadProblemCoordinationPage = lazy(() => import('./pages/OlympiadProblemCoordinationPage.jsx'));
const MyStudentsPage = lazy(() => import('./pages/MyStudentsPage.jsx'));
const StudentDetailPage = lazy(() => import('./pages/StudentDetailPage.jsx'));
const ClaimPage = lazy(() => import('./pages/ClaimPage.jsx'));
const ClassLoginPage = lazy(() => import('./pages/ClassLoginPage.jsx'));
const ClassLoginEnterPage = lazy(() => import('./pages/ClassLoginEnterPage.jsx'));
const MyOlympiadsPage = lazy(() => import('./pages/MyOlympiadsPage.jsx'));
const MyPracticePage = lazy(() => import('./pages/MyPracticePage.jsx'));
const PracticeLeaderboardPage = lazy(() => import('./pages/PracticeLeaderboardPage.jsx'));
const MyOlympiadRegistrationPage = lazy(() => import('./pages/MyOlympiadRegistrationPage.jsx'));
const CheckoutPage = lazy(() => import('./pages/CheckoutPage.jsx'));
const MyPurchasesPage = lazy(() => import('./pages/MyPurchasesPage.jsx'));
const MembershipPlansPage = lazy(() => import('./pages/MembershipPlansPage.jsx'));

function App() {
  return (
    <Suspense fallback={<LoadingState />}>
      <Routes>
        {/* Public routes */}
        <Route path="/welcome" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/password-reset" element={<PasswordResetRequestPage />} />
        {/* Нууц үг баталгаажуулах/шинэчлэх зам. uidb64 болон token-г URL-аас авна */}
        <Route path="/reset-password/:uidb64/:token" element={<PasswordResetConfirmPage />} />
        <Route path="/callback" element={<CallbackPage />} />
        {/* Board апп (board.mathminds.club) руу MathMinds нэвтрэлт дамжуулах */}
        <Route path="/board-sso" element={<BoardSsoPage />} />
        <Route path="/board-logout" element={<BoardLogoutPage />} />
        {/* Олимпиадын имэйлийн link: /r#<token> */}
        <Route path="/r" element={<ClaimPage />} />
        {/* Ангийн QR-аар нэвтрэх: нэрсийн жагсаалт, имэйлээр ирсэн линк */}
        <Route path="/k/enter" element={<ClassLoginEnterPage />} />
        <Route path="/k/:code" element={<ClassLoginPage />} />

        {/* Шинэ хэрэглэгчийн 3 алхамт танилцуулга */}
        <Route
          path="/onboarding"
          element={
            <ProtectedRoute>
              <OnboardingPage />
            </ProtectedRoute>
          }
        />

        {/* Нийтэд нээлттэй харилцан яриа харах */}
        <Route
          path="/messages/conversation/:conversationUuid"
          element={
              <ConversationViewPage />
          }
        />

        {/* Info Pages - /info/* руу redirect */}
        <Route path="/about" element={<Navigate to="/info/about" replace />} />
        <Route path="/nomads360" element={<Navigate to="/info/nomads360" replace />} />
        <Route path="/membership-guide" element={<Navigate to="/info/membership-guide" replace />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />
        <Route path="/teachers" element={<Navigate to="/info/teachers" replace />} />

        {/* Олимпиад: нэвтрэлтгүй үзнэ; бүртгүүлэх гэх мэт үйлдэлд нэвтрэлт шаардана */}
        <Route element={<PublicOrAppLayout />}>
          <Route path="/olympiads" element={<OlympiadsPage />} />
          <Route path="/olympiads/sheet-guide" element={<OlympiadSheetGuidePage />} />
          <Route path="/olympiads/:slug" element={<OlympiadDetailPage />} />
          <Route path="/contest-login" element={<ContestLoginPage />} />
          <Route path="/olympiads/:slug/roster" element={<OlympiadRosterPage />} />
          <Route path="/olympiads/:slug/practice/leaderboard" element={<PracticeLeaderboardPage />} />
          <Route path="/posters" element={<ClassroomPostersPage />} />
        </Route>

        {/* Хамгаалагдсан хуудсууд - Layout дотор */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          {/* Үндсэн хуудас - role-д тохирсон dashboard руу чиглүүлэх, эсвэл feed */}
          <Route index element={<HomeRedirect />} />
          <Route path="feed" element={<Feed />} />
          <Route path="dashboard" element={<MyDayPage />} />
          <Route path="parent-dashboard" element={<ParentDashboardPage />} />
          <Route path="bookmarks" element={<BookmarksPage />} />
          <Route path="notifications" element={<NotificationsPage />} />
          <Route path="messages" element={<MessagesPage />} />

          {/* Олимпиад (нийтэд нээлттэй хуудсууд доорх PublicOrAppLayout-д) */}
          <Route path="my-students" element={<MyStudentsPage />} />
          <Route path="my-students/:id" element={<StudentDetailPage />} />
          <Route path="my-olympiads" element={<MyOlympiadsPage />} />
          <Route path="practice/:slug" element={<MyPracticePage />} />
          <Route path="my-olympiads/:id" element={<MyOlympiadRegistrationPage />} />
          <Route path="admin/olympiads" element={<AdminRoute><OlympiadsAdminListPage /></AdminRoute>} />
          <Route path="admin/olympiads/new" element={<AdminRoute><OlympiadFormPage /></AdminRoute>} />
          <Route path="admin/olympiads/:slug/edit" element={<AdminRoute><OlympiadFormPage /></AdminRoute>} />
          <Route path="olympiads/:slug/grade" element={<OlympiadGradingPage />} />
          <Route path="olympiads/:slug/grade/problems/:n" element={<OlympiadProblemCoordinationPage />} />
          <Route path="admin/olympiads/:slug" element={<AdminRoute><OlympiadAdminPage /></AdminRoute>} />

          {/* AI Ярилцлага Шийдэгч */}
          <Route path="solver" element={<SolverPage />} />

          {/* Post дэлгэрэнгүй */}
          <Route path="post/:postId" element={<PostDetailPage />} />

          {/* Article хуудсууд */}
          <Route path="article/:uuid" element={<ArticleDetailPage />} />
          <Route path="article/:uuid/edit" element={<ArticleEditPage />} />
          <Route path="articles" element={<Navigate to="/content/browse?type=articles" replace />} />

          {/* Problem хуудсууд */}
          <Route path="problem/:uuid" element={<ProblemDetailPage />} />
          <Route path="problem/:uuid/edit" element={<ProblemEditPage />} />
          <Route path="problem/:uuid/solution/new" element={<SolutionEditPage />} />
          <Route path="solution/:solutionUuid/edit" element={<SolutionEditPage />} />
          <Route path="problems" element={<Navigate to="/content/browse?type=problems" replace />} />

          {/* Formula хуудсууд */}
          <Route path="formulas" element={<Navigate to="/content/browse?type=formulas" replace />} />
          <Route path="formula/:uuid" element={<FormulaDetailPage />} />
          <Route path="formula/:uuid/edit" element={<FormulaEditPage />} />
          <Route path="latex-examples" element={<LaTeXExamplesPage />} />

          {/* Тестүүд */}
          <Route path="quizzes" element={<Navigate to="/content/browse?type=quizzes" replace />} />
          <Route path="quiz/:uuid" element={<QuizDetailPage />} />
          <Route path="quiz/:uuid/edit" element={<QuizEditPage />} />
          <Route path="quiz/:uuid/take" element={<QuizTakePage />} />
          <Route path="quiz/:quizUuid/result/:sheetId" element={<QuizResultPage />} />
          <Route path="quiz/:uuid/student-answers" element={<QuizStudentAnswersPage />} />
          <Route path="quiz/:uuid/leaderboard" element={<QuizLeaderboardPage />} />
          <Route path="quiz/generate-curriculum" element={<QuizGenerateCurriculumPage />} />

          {/* Хөтөлбөрийн дэлгэрэнгүй хуудас */}
          <Route path="programs/:id" element={<ProgramDetailPage />} />
          <Route path="programs/:programId/topics/:topicId" element={<TopicLearnPage />} />

          {/* Профайл */}
          <Route path="profile" element={<MyProfileRedirect />} />
          <Route path="profile/:username" element={<ProfilePage />} />
          <Route path="profile/edit" element={<ProfileEditPage />} />
          <Route path="profile/:username/followers" element={<FollowersPage />} />
          <Route path="profile/:username/following" element={<FollowingPage />} />
          <Route path="users/suggested" element={<SuggestedUsersPage />} />

          {/* Coin шилжүүлэх */}
          <Route path="coins/transfer" element={<CoinTransferPage />} />

          {/* Клубууд */}
          <Route path="clubs/*" element={<ClubsRoutes />} />

          {/* Багшийн урилгууд */}
          <Route path="teacher-invitations" element={<TeacherInvitationsPage />} />

          {/* Reports - Admin болон Teacher нар л хандах боломжтой */}
          <Route
            path="reports"
            element={
              <AdminRoute allowTeacher={true}>
                <ReportsPage />
              </AdminRoute>
            }
          />

          {/* Багшийн хяналтын самбар - Admin болон Teacher нар л хандах боломжтой */}
          <Route
            path="teacher-dashboard"
            element={
              <AdminRoute allowTeacher={true}>
                <TeacherDashboardPage />
              </AdminRoute>
            }
          />

          {/* Сурагчдын "Өдрийн 5 бодлого" (бүлгээр) - зөвхөн Admin болон Teacher */}
          <Route
            path="teacher-dashboard/daily"
            element={
              <AdminRoute allowTeacher={true}>
                <TeacherDailyProblemsPage />
              </AdminRoute>
            }
          />

          {/* Сурагчийн сэдвийн чадварын тайлан (радар) - зөвхөн Admin болон Teacher */}
          <Route
            path="teacher-dashboard/students/:username"
            element={
              <AdminRoute allowTeacher={true}>
                <TeacherStudentReportPage />
              </AdminRoute>
            }
          />
        </Route>

        {/* AI Багш нартай чат - Fullscreen */}
        <Route
          path="/ai-chat/messages"
          element={
            <ProtectedRoute>
                <MessagesPage aiOnly={true} />
            </ProtectedRoute>
          }
        />

        {/* AI хамтарсан бодолт - Fullscreen, staff only */}
        <Route
          path="/problem/:uuid/ai-solve"
          element={
            <ProtectedRoute>
              <AISolverPage />
            </ProtectedRoute>
          }
        />

        {/* Бодлогын сан - Fullscreen browse */}
        <Route
          path="/problems/browse"
          element={
            <ProtectedRoute>
              <ProblemsBrowsePage />
            </ProtectedRoute>
          }
        />

        {/* Өгүүллийн сан - Fullscreen browse */}
        <Route
          path="/articles/browse"
          element={
            <ProtectedRoute>
              <ArticlesBrowsePage />
            </ProtectedRoute>
          }
        />

        {/* Томьёоны сан - Fullscreen browse */}
        <Route
          path="/formulas/browse"
          element={
            <ProtectedRoute>
              <FormulasBrowsePage />
            </ProtectedRoute>
          }
        />

        {/* Тестийн сан - Fullscreen browse */}
        <Route
          path="/quizzes/browse"
          element={
            <ProtectedRoute>
              <QuizzesBrowsePage />
            </ProtectedRoute>
          }
        />

        {/* Нэгдсэн контентийн сан - зөвхөн багш, staff */}
        <Route
          path="/content/browse"
          element={
            <AdminRoute allowTeacher={true}>
              <ContentBrowsePage />
            </AdminRoute>
          }
        />

        {/* Клубуудын жагсаалт - Fullscreen browse */}
        <Route
          path="/clubs/browse"
          element={
            <ProtectedRoute>
              <ClubsBrowsePage />
            </ProtectedRoute>
          }
        />

        {/* Мэдээлэл хуудас - sidebar цэстэй */}
        <Route path="/info" element={<InfoPage />}>
          <Route index element={<Navigate to="/info/about" replace />} />
          <Route path="about" element={<AboutPage />} />
          <Route path="results" element={<EfficiencyReportPage />} />
          <Route path="guide" element={<GuidePage />} />
          <Route path="membership-guide" element={<MembershipGuidePage />} />
          <Route path="ai-guide" element={<AIGuidePage />} />
          <Route path="nomads360" element={<Nomads360Page />} />
          <Route path="teachers" element={<TopTeachersPage />} />
        </Route>

        {/* E-commerce хуудсууд — StoreLayout sidebar-тай */}
        <Route
          element={
            <ProtectedRoute>
              <StoreLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/products"        element={<ProductListPage />} />
          <Route path="/products/:id"    element={<ProductDetailPage />} />
          <Route path="/cart"            element={<CartPage />} />
          <Route path="/checkout"        element={<CheckoutPage />} />
          <Route path="/my-purchases"    element={<MyPurchasesPage />} />
          <Route path="/purchases/:userId" element={<MyPurchasesPage />} />
        </Route>
        <Route
          path="/membership"
          element={
            <ProtectedRoute>
              <MembershipPlansPage />
            </ProtectedRoute>
          }
        />

        {/* Admin Dashboard */}
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <DashboardPage />
            </AdminRoute>
          }
        />

        {/* MMO Import - Staff only */}
        <Route
          path="/admin/mmo-import"
          element={
            <AdminRoute>
              <MMOImportPage />
            </AdminRoute>
          }
        />

        {/* Doc Import - Staff only */}
        <Route
          path="/admin/doc-import"
          element={
            <AdminRoute>
              <DocImportPage />
            </AdminRoute>
          }
        />

        {/* All Users - Staff only */}
        <Route
          path="/admin/all-users"
          element={
            <AdminRoute>
              <AllUsersPage />
            </AdminRoute>
          }
        />

        {/* Sales Stats - Staff only */}
        <Route
          path="/admin/sales-stats"
          element={
            <AdminRoute>
              <SalesStatsPage />
            </AdminRoute>
          }
        />

        {/* Curriculum Admin - Staff only */}
        <Route
          path="/admin/curriculum"
          element={
            <AdminRoute>
              <CurriculumAdminPage />
            </AdminRoute>
          }
        />

        {/* Django Commands - Staff only */}
        <Route
          path="/admin/commands"
          element={
            <AdminRoute>
              <DjangoCommandsPage />
            </AdminRoute>
          }
        />

        {/* AI Conversations - Staff only */}
        <Route
          path="/admin/ai-conversations"
          element={
            <AdminRoute>
              <AIConversationsPage />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/conversation/:conversationUuid"
          element={
            <AdminRoute>
                <AdminConversationPage />
            </AdminRoute>
          }
        />

        {/* AI Загварууд - Staff only */}
        <Route
          path="/admin/ai-models"
          element={
            <AdminRoute>
              <AIModelsPage />
            </AdminRoute>
          }
        />

        {/* AI Сургалтын Систем - Staff only */}
        <Route
          path="/admin/ai-learning-system"
          element={
            <AdminRoute>
              <AILearningSystemPage />
            </AdminRoute>
          }
        />

        {/* Алгоритмууд - Staff only */}
        <Route
          path="/admin/algorithms"
          element={
            <AdminRoute>
              <AlgorithmsPage />
            </AdminRoute>
          }
        />

        {/* Системийн Тохиргоо - Staff only */}
        <Route
          path="/admin/system-settings"
          element={
            <AdminRoute>
              <SystemSettingsPage />
            </AdminRoute>
          }
        />

        {/* Math Terms - Staff only */}
        <Route
          path="/admin/math-terms"
          element={
            <AdminRoute>
              <MathTermsPage />
            </AdminRoute>
          }
        />

        {/* AI Багш нар - Staff only */}
        <Route
          path="/admin/ai-teachers"
          element={
            <AdminRoute>
              <AITeachersAdminPage />
            </AdminRoute>
          }
        />

        {/* ЭЕШ дүн - Staff only */}
        <Route
          path="/admin/eec-results"
          element={
            <AdminRoute>
              <EECResultsPage />
            </AdminRoute>
          }
        />

        {/* ЭЕШ статистик - Staff only */}
        <Route
          path="/admin/eec-stats"
          element={
            <AdminRoute>
              <EECStatsPage />
            </AdminRoute>
          }
        />

        {/* ЭЕШ жишиг бодлого засах - Staff only */}
        <Route
          path="/admin/eesh-jishig"
          element={
            <AdminRoute>
              <EeshJishigAdminPage />
            </AdminRoute>
          }
        />

        {/* ЭЕШ жишиг бодлогын summary - Staff only */}
        <Route
          path="/admin/eesh-jishig-summary"
          element={
            <AdminRoute>
              <EeshJishigSummaryPage />
            </AdminRoute>
          }
        />

        {/* ЭЕШ бэлтгэлийн номын бодлого засах - Staff only */}
        <Route
          path="/admin/eesh-books"
          element={
            <AdminRoute>
              <BookProblemsAdminPage />
            </AdminRoute>
          }
        />

        {/* Чанарын аудитын хамгийн муу бодлогуудыг дараалан засах - Staff only */}
        <Route
          path="/admin/quality-audit-review"
          element={
            <AdminRoute>
              <QualityAuditReviewPage />
            </AdminRoute>
          }
        />

        {/* Email Campaigns - Staff only */}
        <Route
          path="/admin/emails"
          element={
            <AdminRoute>
              <Layout />
            </AdminRoute>
          }
        >
          <Route index element={<EmailCampaignsPage />} />
          <Route path="create" element={<EmailCampaignCreatePage />} />
          <Route path=":id" element={<EmailCampaignDetailPage />} />
        </Route>

        {/* Teacher Edit - Staff only */}
        <Route
          path="/teacher/new"
          element={
            <AdminRoute>
              <TeacherEditPage />
            </AdminRoute>
          }
        />
        <Route
          path="/teacher/:id/edit"
          element={
            <AdminRoute>
              <TeacherEditPage />
            </AdminRoute>
          }
        />

        {/* Catch all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}

export default App;
