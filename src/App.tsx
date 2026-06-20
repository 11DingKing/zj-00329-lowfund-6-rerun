import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "@/pages/Home";
import EnterpriseLayout from "@/layouts/EnterpriseLayout";
import Dashboard from "@/pages/enterprise/Dashboard";
import Apply from "@/pages/enterprise/Apply";
import ApplicationList from "@/pages/enterprise/ApplicationList";
import ApplicationDetail from "@/pages/enterprise/ApplicationDetail";
import AdminLayout from "@/layouts/AdminLayout";
import AdminDashboard from "@/pages/admin/Dashboard";
import ReviewDashboard from "@/pages/admin/ReviewDashboard";
import PreliminaryReview from "@/pages/admin/PreliminaryReview";
import ExpertReview from "@/pages/admin/ExpertReview";
import ApprovalReview from "@/pages/admin/ApprovalReview";
import FundingReview from "@/pages/admin/FundingReview";
import FundPool from "@/pages/admin/FundPool";
import Queue from "@/pages/admin/Queue";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/other" element={<div className="text-center text-xl">Other Page - Coming Soon</div>} />
        <Route
          path="/enterprise"
          element={
            <EnterpriseLayout>
              <Dashboard />
            </EnterpriseLayout>
          }
        />
        <Route
          path="/enterprise/apply"
          element={
            <EnterpriseLayout>
              <Apply />
            </EnterpriseLayout>
          }
        />
        <Route
          path="/enterprise/applications"
          element={
            <EnterpriseLayout>
              <ApplicationList />
            </EnterpriseLayout>
          }
        />
        <Route
          path="/enterprise/applications/:id"
          element={
            <EnterpriseLayout>
              <ApplicationDetail />
            </EnterpriseLayout>
          }
        />
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="review" element={<ReviewDashboard />} />
          <Route path="review/preliminary/:id" element={<PreliminaryReview />} />
          <Route path="review/expert/:id" element={<ExpertReview />} />
          <Route path="review/approval/:id" element={<ApprovalReview />} />
          <Route path="funding/:id" element={<FundingReview />} />
          <Route path="fund-pool" element={<FundPool />} />
          <Route path="queue" element={<Queue />} />
        </Route>
      </Routes>
    </Router>
  );
}
