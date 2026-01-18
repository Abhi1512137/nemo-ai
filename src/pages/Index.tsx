import { useState, useEffect } from "react";
import { Navigation } from "@/components/Navigation";
import { Overview } from "@/pages/Overview";
import { Analysis } from "@/pages/Analysis";
import { Research } from "@/pages/Research";
import { Evidence } from "@/pages/Evidence";
import { Ethics } from "@/pages/Ethics";

const Index = () => {
  const [currentPage, setCurrentPage] = useState("overview");

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.slice(1);
      if (hash && ["overview", "analysis", "research", "evidence", "ethics"].includes(hash)) {
        setCurrentPage(hash);
      }
    };

    handleHashChange();
    window.addEventListener('hashchange', handleHashChange);
    
    return () => {
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, []);

  const handleNavigate = (page: string) => {
    setCurrentPage(page);
    window.location.hash = page;
  };

  const renderCurrentPage = () => {
    switch (currentPage) {
      case "analysis":
        return <Analysis />;
      case "research":
        return <Research />;
      case "evidence":
        return <Evidence />;
      case "ethics":
        return <Ethics />;
      default:
        return <Overview onNavigate={handleNavigate} />;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation currentPage={currentPage} onNavigate={handleNavigate} />
      {renderCurrentPage()}
    </div>
  );
};

export default Index;
