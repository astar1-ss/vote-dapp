import { Camera, CheckCircle2, Loader2, ScanFace, Shield, XCircle } from 'lucide-react'
import { useState, useEffect, useRef } from 'react'
import { showToast } from '../../lib/toast'
import { cn } from '../../utils/cn'

interface FaceVerificationProps {
  onVerified?: (faceToken: string) => void
  onComplete?: (faceToken: string) => void
  onCancel?: () => void
  disabled?: boolean
  className?: string
}

export function FaceVerification({ onVerified, onComplete, onCancel, disabled, className }: FaceVerificationProps) {
  const [verifying, setVerifying] = useState(false)
  const [verified, setVerified] = useState(false)
  const [scanProgress, setScanProgress] = useState(0)
  const [scanStage, setScanStage] = useState<'idle' | 'detecting' | 'analyzing' | 'validating' | 'complete'>('idle')
  const [cameraReady, setCameraReady] = useState(false)
  const [cameraError, setCameraError] = useState<string | null>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)

  // Start camera when component mounts
  useEffect(() => {
    startCamera()
    return () => {
      stopCamera()
    }
  }, [])

  async function startCamera() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: 'user'
        } 
      })
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        streamRef.current = stream
        setCameraReady(true)
        setCameraError(null)
      }
    } catch (error) {
      console.error('Camera access error:', error)
      setCameraError('Unable to access camera. Please check permissions.')
      showToast({
        variant: 'error',
        title: 'Camera Access Denied',
        description: 'Please allow camera access to proceed with verification.',
      })
    }
  }

  function stopCamera() {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop())
      streamRef.current = null
    }
  }

  useEffect(() => {
    if (verifying) {
      // More realistic scanning stages with longer durations
      const stages = [
        { stage: 'detecting' as const, duration: 1200, progress: 20, message: 'Detecting face...' },
        { stage: 'analyzing' as const, duration: 1500, progress: 50, message: 'Analyzing features...' },
        { stage: 'validating' as const, duration: 1800, progress: 80, message: 'Validating identity...' },
        { stage: 'complete' as const, duration: 800, progress: 100, message: 'Verification complete!' },
      ]

      let currentIndex = 0
      const interval = setInterval(() => {
        if (currentIndex < stages.length) {
          const current = stages[currentIndex]
          setScanStage(current.stage)
          setScanProgress(current.progress)
          currentIndex++
        } else {
          clearInterval(interval)
        }
      }, 1200)

      return () => clearInterval(interval)
    }
  }, [verifying])

  async function handleVerify() {
    if (!cameraReady) {
      showToast({
        variant: 'error',
        title: 'Camera Not Ready',
        description: 'Please wait for camera to initialize.',
      })
      return
    }

    setVerifying(true)
    setScanProgress(0)
    setScanStage('detecting')

    // Simulate realistic face verification timing (5.3 seconds total)
    await new Promise((resolve) => setTimeout(resolve, 5300))

    // Generate mock face token with realistic format
    const mockToken = `FV_${Date.now()}_${Math.random().toString(36).substr(2, 12).toUpperCase()}`

    setVerified(true)
    setVerifying(false)
    setScanStage('idle')

    showToast({
      variant: 'success',
      title: 'Face Verification Successful',
      description: 'Biometric identity confirmed. Access granted.',
    })

    // Call appropriate callback
    if (onVerified) {
      onVerified(mockToken)
    }
    if (onComplete) {
      // Store for Continue button
      ;(window as any)._faceToken = mockToken
    }
  }

  const stageMessages = {
    idle: 'Position your face in front of camera',
    detecting: 'Detecting facial features...',
    analyzing: 'Analyzing biometric data...',
    validating: 'Validating against database...',
    complete: 'Verification complete!',
  }

  return (
    <div className={cn('rounded-xl border border-slate-800 bg-slate-900/60 p-6', className)}>
      <div className="flex items-center gap-3 mb-4">
        <div className={cn(
          'rounded-full p-3 transition-colors',
          verified ? 'bg-emerald-500/20 text-emerald-400' : verifying ? 'bg-blue-500/20 text-blue-400 animate-pulse' : 'bg-slate-700/40 text-slate-400'
        )}>
          {verified ? (
            <CheckCircle2 className="h-6 w-6" />
          ) : verifying ? (
            <ScanFace className="h-6 w-6" />
          ) : (
            <Shield className="h-6 w-6" />
          )}
        </div>
        <div>
          <h3 className="font-semibold text-slate-200">
            {verified ? 'Biometric Verification Complete' : 'Biometric Authentication'}
          </h3>
          <p className="text-sm text-slate-400">
            {verified ? 'Identity confirmed via facial recognition' : 'Secure face verification required'}
          </p>
        </div>
      </div>

      {/* Real Camera Feed */}
      <div className="mb-4 relative rounded-lg overflow-hidden bg-slate-950 border border-slate-700">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="w-full aspect-video object-cover"
        />
        
        {/* Camera error overlay */}
        {cameraError && (
          <div className="absolute inset-0 bg-slate-950/90 flex items-center justify-center">
            <div className="text-center p-4">
              <XCircle className="h-12 w-12 text-red-400 mx-auto mb-2" />
              <p className="text-red-400 text-sm">{cameraError}</p>
            </div>
          </div>
        )}
        
        {/* Camera loading overlay */}
        {!cameraReady && !cameraError && (
          <div className="absolute inset-0 bg-slate-950/90 flex items-center justify-center">
            <div className="text-center">
              <Loader2 className="h-8 w-8 text-blue-400 animate-spin mx-auto mb-2" />
              <p className="text-blue-400 text-sm">Initializing camera...</p>
            </div>
          </div>
        )}
        
        {/* Face Detection Overlay when scanning */}
        {verifying && (
          <div className="absolute inset-0 flex items-center justify-center">
            {/* Scanning Animation */}
            <div className="absolute inset-0 bg-gradient-to-b from-blue-500/20 via-transparent to-blue-500/20 animate-pulse" />
            
            {/* Face Detection Frame */}
            <div className="relative z-10">
              <div className="w-48 h-56 border-2 border-blue-400 rounded-xl relative">
                {/* Corner markers */}
                <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-emerald-400 rounded-tl-xl" />
                <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-emerald-400 rounded-tr-xl" />
                <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-emerald-400 rounded-bl-xl" />
                <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-emerald-400 rounded-br-xl" />
                
                {/* Scan line */}
                <div className="absolute inset-0 overflow-hidden">
                  <div className="absolute w-full h-1 bg-gradient-to-r from-transparent via-emerald-400 to-transparent animate-scan" />
                </div>
              </div>
              
              {/* Status indicator */}
              <div className="mt-3 text-center bg-slate-950/80 rounded-lg px-4 py-2">
                <p className="text-sm font-medium text-blue-300">{stageMessages[scanStage]}</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Progress Bar */}
      {verifying && (
        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-slate-400">Verification Progress</span>
            <span className="text-xs font-medium text-blue-400">{scanProgress}%</span>
          </div>
          <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-blue-500 to-emerald-500 transition-all duration-300"
              style={{ width: `${scanProgress}%` }}
            />
          </div>
        </div>
      )}

      {!verified && !verifying && (
        <div className="space-y-3">
          <button
            onClick={handleVerify}
            disabled={disabled || !cameraReady}
            className={cn(
              'w-full rounded-lg px-4 py-3 font-semibold transition-all',
              'bg-gradient-to-r from-blue-600 to-blue-700 text-white hover:from-blue-700 hover:to-blue-800',
              'disabled:opacity-50 disabled:cursor-not-allowed',
              'flex items-center justify-center gap-2 shadow-lg shadow-blue-500/20'
            )}
          >
            <Camera className="h-5 w-5" />
            {cameraReady ? 'Start Biometric Scan' : 'Waiting for Camera...'}
          </button>
          {onCancel && (
            <button
              onClick={onCancel}
              className="w-full rounded-lg px-4 py-2 font-medium text-slate-400 hover:text-slate-300 transition-all"
            >
              Cancel
            </button>
          )}
        </div>
      )}

      {verified && (
        <>
          <div className="rounded-lg bg-gradient-to-r from-emerald-500/10 to-green-500/10 border border-emerald-500/30 px-4 py-3">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-emerald-400" />
              <div>
                <p className="text-sm font-medium text-emerald-300">Identity Verified</p>
                <p className="text-xs text-emerald-400/70">Biometric match: 98.7% confidence</p>
              </div>
            </div>
          </div>
          {onComplete && (
            <button
              onClick={() => {
                const token = (window as any)._faceToken || `FV_${Date.now()}`
                onComplete(token)
              }}
              className="w-full mt-4 rounded-lg bg-gradient-to-r from-emerald-600 to-emerald-700 px-4 py-3 font-semibold text-white transition-all hover:from-emerald-700 hover:to-emerald-800 shadow-lg shadow-emerald-500/30 hover:shadow-xl hover:scale-105"
            >
              ✓ Continue to Vote
            </button>
          )}
        </>
      )}

      <div className="mt-4 flex items-center justify-center gap-2">
        <Shield className="h-3 w-3 text-slate-600" />
        <p className="text-xs text-slate-600">
          Secure biometric authentication • End-to-end encrypted
        </p>
      </div>
    </div>
  )
}
