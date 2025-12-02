import React, { useState, useEffect } from "react";
import { collection, query, orderBy, onSnapshot } from "firebase/firestore";
import { db } from "../firebase";
import { SectionWrapper } from "../hoc";
import { styles } from "../styles";

const AdminPanel = () => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [password, setPassword] = useState("");
  const [authenticated, setAuthenticated] = useState(false);

  // The correct password to access the admin panel
  const correctPassword = "admin123"; // Change this to a secure password

  const handleLogin = (e) => {
    e.preventDefault();
    if (password === correctPassword) {
      setAuthenticated(true);
      localStorage.setItem("adminAuthenticated", "true");
    } else {
      setError("Incorrect password");
    }
  };

  useEffect(() => {
    // Check if already authenticated
    const isAuthenticated = localStorage.getItem("adminAuthenticated") === "true";
    if (isAuthenticated) {
      setAuthenticated(true);
    }

    // Only fetch messages if authenticated
    if (authenticated) {
      setLoading(true);
      const q = query(collection(db, "messages"), orderBy("timestamp", "desc"));
      
      const unsubscribe = onSnapshot(
        q,
        (querySnapshot) => {
          const messagesData = [];
          querySnapshot.forEach((doc) => {
            messagesData.push({
              id: doc.id,
              ...doc.data(),
              timestamp: doc.data().timestamp?.toDate().toLocaleString() || "No timestamp"
            });
          });
          setMessages(messagesData);
          setLoading(false);
        },
        (err) => {
          console.error("Error fetching messages:", err);
          setError("Failed to fetch messages");
          setLoading(false);
        }
      );

      return () => unsubscribe();
    }
  }, [authenticated]);

  const handleLogout = () => {
    setAuthenticated(false);
    localStorage.removeItem("adminAuthenticated");
  };

  if (!authenticated) {
    return (
      <div className="bg-black-100 p-8 rounded-2xl">
        <h2 className={styles.sectionHeadText}>Admin Login</h2>
        <p className={styles.sectionSubText}>Enter password to access the admin panel</p>
        
        <form onSubmit={handleLogin} className="mt-8">
          {error && <p className="text-red-500 mb-4">{error}</p>}
          <div className="flex flex-col mb-4">
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="bg-tertiary py-4 px-6 placeholder:text-secondary text-white rounded-lg outline-none border-none font-medium"
              required
            />
          </div>
          <button
            type="submit"
            className="bg-tertiary py-3 px-8 rounded-xl outline-none w-fit text-white font-bold shadow-md shadow-primary hover:bg-blue-600 transition-colors"
          >
            Login
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="bg-black-100 p-8 rounded-2xl">
      <div className="flex justify-between items-center mb-8">
        <h2 className={styles.sectionHeadText}>Messages</h2>
        <button
          onClick={handleLogout}
          className="bg-red-600 py-2 px-4 rounded-lg text-white font-medium hover:bg-red-700 transition-colors"
        >
          Logout
        </button>
      </div>

      {loading ? (
        <p className="text-white">Loading messages...</p>
      ) : error ? (
        <p className="text-red-500">{error}</p>
      ) : messages.length === 0 ? (
        <p className="text-white">No messages yet.</p>
      ) : (
        <div className="space-y-6">
          {messages.map((message) => (
            <div key={message.id} className="bg-tertiary p-6 rounded-lg">
              <div className="flex justify-between">
                <h3 className="text-white font-bold text-xl">{message.name}</h3>
                <span className="text-secondary text-sm">{message.timestamp}</span>
              </div>
              <p className="text-secondary mt-1">{message.email}</p>
              <p className="text-white mt-4 whitespace-pre-wrap">{message.message}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SectionWrapper(AdminPanel, "admin"); 