import React, { useEffect, useState } from "react";
import DashboardPage from "./pages/DashboardPage.jsx";
import UnitPage from "./pages/UnitPage.jsx";
import TopicPage from "./pages/TopicPage.jsx";
import { readCompletedProgress, saveCompletedProgress } from "./services/storage.js";
import { parseHashRoute } from "./utils/router.js";

export default function App() {
  const [completed, setCompleted] = useState(readCompletedProgress);
  const [route, setRoute] = useState(() => parseHashRoute());

  useEffect(() => {
    saveCompletedProgress(completed);
  }, [completed]);

  useEffect(() => {
    function handleHashChange() {
      const nextRoute = parseHashRoute();
      setRoute(nextRoute);
      if (nextRoute.view !== "dashboard" || !nextRoute.anchorId) {
        window.scrollTo(0, 0);
      }
    }

    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  function toggleTopic(id) {
    setCompleted((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
    );
  }

  if (route.view === "topic") {
    return (
      <TopicPage
        topicId={route.topicId}
        completed={completed}
        onToggleTopic={toggleTopic}
      />
    );
  }

  if (route.view === "unit") {
    return (
      <UnitPage
        unitId={route.unitId}
        completed={completed}
        onToggleTopic={toggleTopic}
      />
    );
  }

  return (
    <DashboardPage
      completed={completed}
      onToggleTopic={toggleTopic}
      onReplaceCompleted={setCompleted}
      anchorId={route.anchorId}
    />
  );
}
