import { useState } from 'react';

export default function Gps() {
  const [estado, setEstado] = useState('Clique em "Ativar GPS" para validar sua cerca geográfica.');
  const [coords, setCoords] = useState('');

  const ativar = () => {
    if (!('geolocation' in navigator)) {
      setEstado('❌ Seu navegador não suporta GPS.');
      return;
    }
    setEstado('⏳ Solicitando permissão de GPS...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setEstado('✅ GPS Conectado! Você está dentro da área de cobertura.');
        setCoords(`Lat: ${pos.coords.latitude.toFixed(5)} | Lon: ${pos.coords.longitude.toFixed(5)}`);
      },
      () => setEstado('⚠️ Permissão de GPS negada. Ative a localização nas configurações do telefone.'),
      { enableHighAccuracy: true }
    );
  };

  return (
    <div className="tarjeta-contenedor panel-gps">
      <div className="cabecera-gps">
        <h3>📍 GPS em Tempo Real</h3>
        <button className="btn-gps-permiso" onClick={ativar}>Ativar GPS</button>
      </div>
      <div className="mapa-simulado">
        <div className="radar-gps"></div>
        <p>{estado}</p>
        <small>{coords}</small>
      </div>
    </div>
  );
}
