export interface BiometricData {
  faceEmbedding?: string
  fingerprintHash?: string
}

export const registerFaceScan = async (videoElement: HTMLVideoElement): Promise<string> => {
  return new Promise((resolve, reject) => {
    try {
      const canvas = document.createElement('canvas')
      const context = canvas.getContext('2d')

      if (!context) {
        reject(new Error('Could not get canvas context'))
        return
      }

      canvas.width = videoElement.videoWidth
      canvas.height = videoElement.videoHeight
      context.drawImage(videoElement, 0, 0)

      const imageData = canvas.toDataURL('image/jpeg', 0.8)

      const mockEmbedding = btoa(imageData).substring(0, 100)
      resolve(mockEmbedding)
    } catch (error) {
      reject(error)
    }
  })
}

export const registerFingerprint = async (): Promise<string> => {
  return new Promise((resolve, reject) => {
    if (!navigator.credentials) {
      reject(new Error('WebAuthn not supported'))
      return
    }

    navigator.credentials.get({
      publicKey: {
        challenge: new Uint8Array(32),
        allowCredentials: [],
        userVerification: 'required'
      }
    }).then((credential) => {
      if (credential) {
        const mockHash = btoa(JSON.stringify(credential.id)).substring(0, 50)
        resolve(mockHash)
      } else {
        reject(new Error('No credential returned'))
      }
    }).catch(reject)
  })
}

// Mock function for biometric verification - parameters intentionally unused
export const verifyBiometric = async (
  userId: string,
  biometricType: 'face' | 'fingerprint'
): Promise<boolean> => {
  // Mark parameters as intentionally unused
  void userId
  void biometricType

  return new Promise((resolve) => {
    setTimeout(() => resolve(true), 1000)
  })
}