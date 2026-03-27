const rtcConfig = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
  ],
};

export function createPeerConnection({ localStream, onRemoteTrack, onIceCandidate }) {
  const peer = new RTCPeerConnection(rtcConfig);

  if (localStream) {
    localStream.getTracks().forEach((track) => {
      peer.addTrack(track, localStream);
    });
  }

  peer.ontrack = (event) => {
    if (event.streams && event.streams[0] && onRemoteTrack) {
      onRemoteTrack(event.streams[0]);
    }
  };

  peer.onicecandidate = (event) => {
    if (event.candidate && onIceCandidate) {
      onIceCandidate(event.candidate);
    }
  };

  return peer;
}

export async function getLocalMedia(mode = 'video') {
  const wantsVideo = mode !== 'audio';
  return navigator.mediaDevices.getUserMedia({
    audio: true,
    video: wantsVideo,
  });
}

export function stopMediaStream(stream) {
  if (!stream) {
    return;
  }
  stream.getTracks().forEach((track) => track.stop());
}
