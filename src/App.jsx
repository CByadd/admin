import React, { useEffect, useState } from "react";
import { io } from "socket.io-client";
import * as XLSX from "xlsx";

const socket = io("https://backend-server-1-xws8.onrender.com");

function App() {
  const [scores, setScores] = useState([]);
  const [intervalId, setIntervalId] = useState(null);

  useEffect(() => {
    socket.on("connect", () => {
      console.log("Socket.IO Client Connected");
    });

    socket.on("score", (data) => {
      console.log("Received message:", data);
      if (data.type === "score") {
        setScores((prevScores) => [
          ...prevScores,
          {
            appname: data.appName,
            name: data.name,
            std: data.std,
            score: data.value,
          },
        ]);
      }
    });

    socket.on("disconnect", () => {
      console.log("Socket.IO Client Disconnected");
    });

    return () => {
      socket.off("score");
      socket.off("disconnect");
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [intervalId]);

  const downloadScores = () => {
    const worksheet = XLSX.utils.json_to_sheet(scores);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Scores");
    XLSX.writeFile(workbook, "Marks.xlsx");
  };

  const toggleKeepAlive = () => {
    if (intervalId) {
      clearInterval(intervalId);
      setIntervalId(null);
    } else {
      const id = setInterval(() => {
        fetch("https://backend-server-1-xws8.onrender.com/keep-alive")
          .then((response) => response.text())
          .then((data) => console.log("Server response:", data))
          .catch((error) => console.error("Error:", error));
      }, 15000); // Sends a request every 60 seconds
      setIntervalId(id);
    }
  };

  return (
    <div className="maincontainer">
      <div className="navbar">
        <h1>Real-Time Scores</h1>
        <span>
        <button onClick={downloadScores}>Download Marks</button>
        <button onClick={toggleKeepAlive}>
          {intervalId ? "Stop Keeping Server Alive" : "Keep Server Alive"}
        </button>
        </span>
      </div>
      <p>Total Scores Registered: {scores.length}</p>

      <ul className="score-container">
        {scores.map((score, index) => (
          <li key={index} className="detailsbox">
            <h4>{score.appname}</h4>
            <p>{score.name} <span>{score.std}</span></p>
            <p className="mark"><a>{score.score}</a> /15</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default App;
