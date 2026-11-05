import { useEffect } from "react";
import { ClassRegistration, StudioEnquiry } from "./Forms";
import PaperShop from "./PaperShop";
import RailBooking from "./RailBooking";
import "./styles.css";

const destinations = [
  {
    path: "/studio-enquiry",
    title: "Fern Studio",
    description: "Project enquiries",
    page: StudioEnquiry,
  },
  {
    path: "/class-registration",
    title: "Common Table",
    description: "Cooking class registration",
    page: ClassRegistration,
  },
  {
    path: "/paper-shop",
    title: "Margin Goods",
    description: "Paper and desk supplies",
    page: PaperShop,
  },
  {
    path: "/rail-booking",
    title: "Alder Rail",
    description: "Tickets and trip management",
    page: RailBooking,
  },
];

export default function App() {
  const path = window.location.pathname.replace(/\/$/, "") || "/";
  const destination = destinations.find((item) => item.path === path);

  useEffect(() => {
    document.title =
      destination?.title ?? (path === "/" ? "Directory" : "Page not found");
  }, [destination, path]);

  if (destination) {
    const Page = destination.page;
    return <Page />;
  }

  return (
    <main className="shell">
      <h1>{path === "/" ? "Directory" : "Page not found"}</h1>
      {path === "/" ? (
        <div className="grid">
          {destinations.map((item) => (
            <a
              className="panel directory-link"
              href={item.path}
              key={item.path}
            >
              <strong>{item.title}</strong>
              <span>{item.description}</span>
            </a>
          ))}
        </div>
      ) : (
        <a href="/">Go to directory</a>
      )}
    </main>
  );
}
