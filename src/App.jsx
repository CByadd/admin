import React, { useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import * as XLSX from 'xlsx';

const socket = io('https://backend-server-1-xws8.onrender.com');

function App() {
  const [scores, setScores] = useState([]);

  useEffect(() => {
    socket.on('connect', () => {
      console.log('Socket.IO Client Connected');
    });

    socket.on('score', (data) => {
      console.log('Received message:', data);
      if (data.type === 'score') {
        setScores((prevScores) => [
          ...prevScores,
          { appname: data.appName, name: data.name, std: data.std, score: data.value }
        ]);
      }
    });

    socket.on('disconnect', () => {
      console.log('Socket.IO Client Disconnected');
    });

    return () => {
      socket.off('score');
      socket.off('disconnect');
    };
  }, []);

  const downloadScores = () => {
    const worksheet = XLSX.utils.json_to_sheet(scores);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Scores");
    XLSX.writeFile(workbook, "Marks.xlsx");
  };

  return (
    <div className='maincontainer'>
      <h1>Real-Time Scores</h1>
      <p>Total Scores Registered: {scores.length}</p>
      <button onClick={downloadScores}>Download Marks</button>
      <ul className='score-container'>
        {scores.map((score, index) => (
          <li key={index}>
            {score.appname} - {score.name} - {score.std} - Mark: {score.score}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default App;
