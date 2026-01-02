import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useUserStore } from "@/stores/useUserStore";

export default function AppPage() {
  const navigate = useNavigate();
  const { initializeUser } = useUserStore();

  useEffect(() => {
    initializeUser();
  }, [initializeUser]);

  const onNavigate = () => {
    navigate(`/editor`);
  }

  return (
    <main className="page_builder_main">
      <section>
        <h2>Welcome to the Page Builder</h2>
        <p>Create and manage your page layouts with ease.</p>
        <button type="button" onClick={onNavigate}>Get Started</button>
      </section>
    </main>
  )
}
