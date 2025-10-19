import React, { useState, useEffect } from "react";
import "./App.css";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { signOut } from "firebase/auth";
import { useNavigate } from "react-router-dom";
import { auth, db } from "./config";
import {
  collection,
  addDoc,
  query,
  where,
  getDocs,
  deleteDoc,
  doc,
} from "firebase/firestore";

function Home() {
  const [idea, setIdea] = useState("");
  const [pitch, setPitch] = useState("");
  const [loading, setLoading] = useState(false);
  const [myPitches, setMyPitches] = useState([]);
  const navigate = useNavigate();

  const genAI = new GoogleGenerativeAI("AIzaSyBgSYs2os9WEbNkwyB7ZWtZMIH1-X-nBBg");

  
  const handleLogout = async () => {
    await signOut(auth);
    navigate("/login");
  };

  
  const handleGenerate = async () => {
    if (!idea.trim()) {
      setPitch("⚠️ Pehle apna startup idea likho 👇");
      return;
    }

    setLoading(true);
    setPitch("");

    try {
      const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
      const prompt = `
      Tum ek expert AI startup assistant ho.
      Is idea ke liye ek short, creative startup pitch likho:
      "${idea}"
      Output bilingual (English + Roman Urdu) me ho.
      Format:
      - Startup Name:
      - Tagline:
      - Pitch:
      `;

      const result = await model.generateContent(prompt);
      const text = await result.response.text();
      setPitch(text);

      
      const user = auth.currentUser;
      if (user) {
        await addDoc(collection(db, "pitches"), {
          uid: user.uid,
          idea: idea,
          pitch: text,
          createdAt: new Date(),
        });
        fetchMyPitches();
      }

      setIdea("");
    } catch (error) {
      console.error("Error:", error);
      setPitch("😢 Gemini se response nahi aaya, API key ya internet check karo.");
    }

    setLoading(false);
  };


  const fetchMyPitches = async () => {
    const user = auth.currentUser;
    if (!user) return;

    const q = query(collection(db, "pitches"), where("uid", "==", user.uid));
    const querySnapshot = await getDocs(q);

    const data = querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    setMyPitches(data);
  };

  
  const handleDelete = async (id) => {
    await deleteDoc(doc(db, "pitches", id));
    setMyPitches((prev) => prev.filter((p) => p.id !== id));
  };

  
  const handleClearAll = async () => {
    const user = auth.currentUser;
    if (!user) return;

    const q = query(collection(db, "pitches"), where("uid", "==", user.uid));
    const querySnapshot = await getDocs(q);

    const deletePromises = querySnapshot.docs.map((d) => deleteDoc(d.ref));
    await Promise.all(deletePromises);
    setMyPitches([]);
  };

  
  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      if (user) {
        fetchMyPitches();
      } else {
        navigate("/login");
      }
    });

    return () => unsubscribe();
  }, []);

  const Clear = () => setPitch("");

  return (
    <>
      <div className="home-header">
        <h1>PitchCraft</h1>
        <button onClick={handleLogout} className="logout-btn">
          Logout <i className="fa-solid fa-right-from-bracket"></i>
        </button>
      </div>

      <p className="tagline">Tumhara AI Startup Partner • English + Roman Urdu</p>

      <div className="container">
        <label htmlFor="idea">Startup Idea</label>
        <textarea
          id="idea"
          rows="3"
          placeholder="Apna startup idea likho..."
          value={idea}
          onChange={(e) => setIdea(e.target.value)}
        ></textarea>

        <button onClick={handleGenerate}>
          {loading ? "Generating..." : "Generate Pitch"}
        </button>

        <div className="result">
          <h2>Generated Pitch:</h2>
          <p>{pitch || "Yahan AI-generated pitch show hogi..."}</p>
        </div>

        <button style={{ marginTop: "15px" }} onClick={Clear}>
          Clear
        </button>
      </div>

      {/* 🔥 My Saved Pitches Section */}
      <div className="my-pitches">
        <h2>📜 My Saved Pitches</h2>
        {myPitches.length === 0 ? (
          <p>Abhi tak koi pitch save nahi hui.</p>
        ) : (
          myPitches.map((p) => (
            <div key={p.id} className="pitch-card">
              <h3>💡 {p.idea}</h3>
              <p>{p.pitch}</p>
              <small>
                {p.createdAt?.seconds
                  ? new Date(p.createdAt.seconds * 1000).toLocaleString()
                  : "No date"}
              </small>
              <button
                style={{
                  marginTop: "15px",
                  background: "#e63946",
                  color: "white",
                  border: "none",
                  padding: "5px 10px",
                  borderRadius: "6px",
                  cursor: "pointer",
                }}
                onClick={() => handleDelete(p.id)}
              >
                Delete
              </button>
            </div>
          ))
        )}

        {myPitches.length > 0 && (
          <button
            style={{
              marginTop: "20px",
              background: "blue",
              color: "white",
              border: "none",
              padding: "8px 15px",
              borderRadius: "8px",
              cursor: "pointer",
            }}
            onClick={handleClearAll}
          >
            Clear All
          </button>
        )}
      </div>

      <footer>© 2025 PitchCraft | Built with <span style={{"color":"white"}}>Yasir Khan</span> for Students</footer>
    </>
  );
}

export default Home;
