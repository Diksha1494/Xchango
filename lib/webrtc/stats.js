import { connectionStrengthLabel } from '../xconnect';

export async function readConnectionQuality(peer) {
  if (!peer || typeof peer.getStats !== 'function') {
    return { rttMs: null, strength: 'Unknown' };
  }

  try {
    const stats = await peer.getStats();
    let rttMs = null;

    stats.forEach((report) => {
      if (report.type === 'candidate-pair' && report.state === 'succeeded' && report.currentRoundTripTime) {
        rttMs = Math.round(report.currentRoundTripTime * 1000);
      }
    });

    return {
      rttMs,
      strength: connectionStrengthLabel(rttMs),
    };
  } catch (error) {
    return { rttMs: null, strength: 'Unknown' };
  }
}
