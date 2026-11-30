import { Route, Routes } from "react-router-dom";
import MainLayout from "@/layouts/MainLayout";
import HomePage from "@/pages/HomePage";
import ResearchPage from "@/pages/ResearchPage";
import { LabDemoPage, LabPage } from "@/pages/LabPages";
import { BlogPage, BlogPostPage, CaseStudyPage, ContactPage, NotFoundPage, WorkPage } from "@/pages/InnerPages";

export default function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/work" element={<WorkPage />} />
        <Route path="/work/:slug" element={<CaseStudyPage />} />
        <Route path="/research" element={<ResearchPage />} />
        <Route path="/lab" element={<LabPage />} />
        <Route path="/lab/:slug" element={<LabDemoPage />} />
        <Route path="/blog" element={<BlogPage />} />
        <Route path="/blog/:slug" element={<BlogPostPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
