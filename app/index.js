import React, { useEffect, useState } from 'react';
import { Text, ScrollView, Button } from 'react-native';
import { Accelerometer, Magnetometer } from 'expo-sensors';

export default function Index() {
  const [steps, setSteps] = useState(0);
  const [direction, setDirection] = useState(0);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [dados, setDados] = useState([]);

  let lastZ = 0;
  let lastStepTime = 0;

  useEffect(() => {

    // 🚶 DETECÇÃO DE PASSO MELHORADA
    Accelerometer.setUpdateInterval(200);
    const accel = Accelerometer.addListener(data => {
      const now = Date.now();

      if (Math.abs(data.z - lastZ) > 1.1 && now - lastStepTime > 400) {
        lastStepTime = now;
        setSteps(s => s + 1);

        const stepSize = 0.7; // metros aproximado

        setPosition(pos => ({
          x: pos.x + stepSize * Math.cos(direction * Math.PI / 180),
          y: pos.y + stepSize * Math.sin(direction * Math.PI / 180)
        }));
      }

      lastZ = data.z;
    });

    // 🧭 BÚSSOLA COM FILTRO (menos tremida)
    Magnetometer.setUpdateInterval(300);
    let smoothAngle = 0;

    const magnet = Magnetometer.addListener(data => {
      let angle = Math.atan2(data.y, data.x) * (180 / Math.PI);
      if (angle < 0) angle += 360;

      // filtro suavizado (low-pass)
      smoothAngle = 0.8 * smoothAngle + 0.2 * angle;

      setDirection(smoothAngle);
    });

    return () => {
      accel.remove();
      magnet.remove();
    };
  }, [direction]);

  // 📡 MEDIÇÃO + SALVAR JUNTO (consistente)
  function salvarPonto() {
    let wifi = -40 - Math.random() * 50; // simulação

    const ponto = {
      x: position.x,
      y: position.y,
      wifi,
    };

    setDados(prev => [...prev, ponto]);
  }

  return (
    <ScrollView style={{ marginTop: 50, padding: 10 }}>

      <Text>🚶 Passos: {steps}</Text>
      <Text>🧭 Direção: {direction.toFixed(1)}°</Text>

      <Text>📍 X: {position.x.toFixed(2)}</Text>
      <Text>📍 Y: {position.y.toFixed(2)}</Text>

      <Button title="Salvar ponto (medir WiFi)" onPress={salvarPonto} />

      <Text style={{ marginTop: 20 }}>🔥 Pontos coletados:</Text>

      {dados.map((d, i) => (
        <Text key={i}>
          {i} → X:{d.x.toFixed(1)} Y:{d.y.toFixed(1)} | {d.wifi.toFixed(0)} dBm
        </Text>
      ))}

    </ScrollView>
  );
}