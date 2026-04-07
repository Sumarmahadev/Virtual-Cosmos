import { useState } from 'react';
import NameScreen from './components/NameScreen';
import Game from './components/Game';

export default function App() {
  const [username, setUsername] = useState('');

  if (!username) {
    return <NameScreen onJoin={setUsername} />;
  }

  return <Game username={username} />;
}
