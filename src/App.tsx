import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { SiteLayout } from './components/layout/SiteLayout';
import { HomePage } from './pages/HomePage';
import { ShopPage } from './pages/ShopPage';
import { BundleDetailPage } from './pages/BundleDetailPage';
import { QuizPage } from './pages/QuizPage';
import { QuizResultsPage } from './pages/QuizResultsPage';
import { DressUpPage } from './pages/DressUpPage';
import { OrderQuestionnairePage } from './pages/OrderQuestionnairePage';
import { ProfilePage } from './pages/ProfilePage';
import {
  CheckoutCancelPage,
  CheckoutSuccessPage,
  CheckoutTestStripePage,
} from './pages/CheckoutPages';
import {
  AboutPage,
  ContactPage,
  FaqPage,
  PrivacyPage,
  ShippingReturnsPage,
  TermsPage,
} from './pages/InfoPages';
import { AdminPage } from './pages/AdminPage';

export function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<SiteLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/shop" element={<ShopPage />} />
              <Route path="/shop/:aesthetic" element={<BundleDetailPage />} />
              <Route path="/quiz" element={<QuizPage />} />
              <Route path="/quiz/results" element={<QuizResultsPage />} />
              <Route path="/dress-up" element={<DressUpPage />} />
              <Route path="/order-questionnaire" element={<OrderQuestionnairePage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/checkout/test-stripe" element={<CheckoutTestStripePage />} />
              <Route path="/checkout/success" element={<CheckoutSuccessPage />} />
              <Route path="/checkout/cancel" element={<CheckoutCancelPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/faq" element={<FaqPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/privacy" element={<PrivacyPage />} />
              <Route path="/terms" element={<TermsPage />} />
              <Route path="/shipping-returns" element={<ShippingReturnsPage />} />
              <Route path="/admin" element={<AdminPage />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
export default App;
