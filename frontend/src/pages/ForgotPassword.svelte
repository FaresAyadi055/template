<script lang="ts">
  import { onDestroy } from 'svelte'
  import { Eye, EyeOff, ArrowLeft, Check } from '@lucide/svelte'
  import { t } from '../lib/i18n.svelte'
  import { navigate } from '../stores/router.svelte'
  import { sendResetOtp, resetPassword } from '../stores/auth.svelte'

  let step = $state<'email' | 'otp' | 'password' | 'done'>('email')
  let email = $state('')
  let otpCode = $state('')
  let newPassword = $state('')
  let showPassword = $state(false)
  let error = $state('')
  let loading = $state(false)
  let otpCooldown = $state(0)
  let otpCooldownTimer: ReturnType<typeof setInterval> | undefined

  onDestroy(() => {
    if (otpCooldownTimer) clearInterval(otpCooldownTimer)
  })

  function handleOtpInput(e: Event) {
    const target = e.target as HTMLInputElement
    otpCode = target.value.replace(/\D/g, '').slice(0, 6)
  }

  async function handleSendOtp() {
    if (!email) {
      error = 'Enter your email address'
      return
    }
    error = ''
    loading = true
    try {
      await sendResetOtp(email)
      step = 'otp'
      otpCooldown = 60
      if (otpCooldownTimer) clearInterval(otpCooldownTimer)
      otpCooldownTimer = setInterval(() => {
        otpCooldown--
        if (otpCooldown <= 0) {
          clearInterval(otpCooldownTimer)
          otpCooldownTimer = undefined
        }
      }, 1000)
    } catch (e) {
      error = (e as Error).message
    } finally {
      loading = false
    }
  }

  async function handleVerifyOtp() {
    if (otpCode.length !== 6) {
      error = 'Enter the 6-digit code'
      return
    }
    error = ''
    step = 'password'
  }

  async function handleResetPassword() {
    if (newPassword.length < 8) {
      error = 'Password must be at least 8 characters'
      return
    }
    error = ''
    loading = true
    try {
      await resetPassword(email, otpCode, newPassword)
      step = 'done'
    } catch (e) {
      error = (e as Error).message
    } finally {
      loading = false
    }
  }

  async function handleResend() {
    error = ''
    loading = true
    try {
      await sendResetOtp(email)
      otpCooldown = 60
      if (otpCooldownTimer) clearInterval(otpCooldownTimer)
      otpCooldownTimer = setInterval(() => {
        otpCooldown--
        if (otpCooldown <= 0) {
          clearInterval(otpCooldownTimer)
          otpCooldownTimer = undefined
        }
      }, 1000)
    } catch (e) {
      error = (e as Error).message
    } finally {
      loading = false
    }
  }
</script>

<main class="min-h-screen flex items-center justify-center px-4">
  <div class="w-full max-w-sm">
    <div class="text-center mb-8">
      <h1 class="text-2xl font-bold text-primary">{t('app.name')}</h1>
      <p class="text-on-surface-variant text-sm mt-1">{t('app.tagline')}</p>
    </div>

    <div class="bg-surface-card rounded-lg p-6 border border-outline">
      {#if step === 'email'}
        <button onclick={() => navigate('login')} class="flex items-center gap-1.5 text-sm text-on-surface-variant hover:text-on-surface mb-4">
          <ArrowLeft size={16} />
          Back to login
        </button>
        <h2 class="text-lg font-bold mb-1">Reset your password</h2>
        <p class="text-sm text-on-surface-variant mb-4">Enter your email and we'll send you a reset code.</p>

        {#if error}
          <div class="bg-lost-bg text-lost-text text-sm p-3 rounded-lg mb-3">{error}</div>
        {/if}

        <form onsubmit={(e) => { e.preventDefault(); handleSendOtp() }} class="space-y-3">
          <input
            bind:value={email}
            type="email"
            placeholder={t('auth.email.placeholder')}
            required
            class="w-full h-12 px-3 rounded-lg border border-outline text-sm bg-surface-container-low focus:outline-none focus:border-primary transition-colors"
          />
          <button
            type="submit"
            disabled={loading || !email}
            class="w-full bg-primary text-on-primary h-12 rounded-lg font-semibold text-sm hover:bg-primary-hover transition-colors disabled:opacity-50"
          >
            {loading ? t('common.loading') : 'Send reset code'}
          </button>
        </form>
      {:else if step === 'otp'}
        <button onclick={() => step = 'email'} class="flex items-center gap-1.5 text-sm text-on-surface-variant hover:text-on-surface mb-4">
          <ArrowLeft size={16} />
          Change email
        </button>
        <h2 class="text-lg font-bold mb-1">Enter reset code</h2>
        <p class="text-sm text-on-surface-variant mb-4">Enter the 6-digit code sent to {email}</p>

        {#if error}
          <div class="bg-lost-bg text-lost-text text-sm p-3 rounded-lg mb-3">{error}</div>
        {/if}

        <form onsubmit={(e) => { e.preventDefault(); handleVerifyOtp() }} class="space-y-3">
          <input
            value={otpCode}
            oninput={handleOtpInput}
            type="text"
            inputmode="numeric"
            pattern="[0-9]*"
            placeholder="000000"
            maxlength={6}
            autocomplete="one-time-code"
            required
            class="w-full h-14 text-center text-2xl font-mono tracking-[0.3em] rounded-lg border border-outline bg-surface-container-low focus:outline-none focus:border-primary transition-colors"
          />
          <button
            type="submit"
            disabled={otpCode.length !== 6}
            class="w-full bg-primary text-on-primary h-12 rounded-lg font-semibold text-sm hover:bg-primary-hover transition-colors disabled:opacity-50"
          >
            Continue
          </button>
        </form>

        <div class="text-center mt-4">
          {#if otpCooldown > 0}
            <p class="text-xs text-on-surface-variant">Resend code in {otpCooldown}s</p>
          {:else}
            <button onclick={handleResend} disabled={loading} class="text-sm text-primary font-semibold hover:underline disabled:opacity-50">
              {loading ? 'Sending...' : 'Resend code'}
            </button>
          {/if}
        </div>
      {:else if step === 'password'}
        <button onclick={() => step = 'otp'} class="flex items-center gap-1.5 text-sm text-on-surface-variant hover:text-on-surface mb-4">
          <ArrowLeft size={16} />
          Back
        </button>
        <h2 class="text-lg font-bold mb-1">Set new password</h2>
        <p class="text-sm text-on-surface-variant mb-4">Choose a new password for your account.</p>

        {#if error}
          <div class="bg-lost-bg text-lost-text text-sm p-3 rounded-lg mb-3">{error}</div>
        {/if}

        <form onsubmit={(e) => { e.preventDefault(); handleResetPassword() }} class="space-y-3">
          <div class="relative">
            <input
              bind:value={newPassword}
              type={showPassword ? 'text' : 'password'}
              placeholder={t('auth.password.placeholder')}
              required
              minlength={8}
              class="w-full h-12 px-3 pr-11 rounded-lg border border-outline text-sm bg-surface-container-low focus:outline-none focus:border-primary transition-colors"
            />
            <button
              type="button"
              onclick={() => showPassword = !showPassword}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              class="absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-on-surface transition-colors"
            >
              {#if showPassword}
                <EyeOff size={20} />
              {:else}
                <Eye size={20} />
              {/if}
            </button>
          </div>
          <button
            type="submit"
            disabled={loading || newPassword.length < 8}
            class="w-full bg-primary text-on-primary h-12 rounded-lg font-semibold text-sm hover:bg-primary-hover transition-colors disabled:opacity-50"
          >
            {loading ? t('common.loading') : 'Reset password'}
          </button>
        </form>
      {:else}
        <div class="text-center py-4">
          <div class="inline-flex items-center justify-center w-14 h-14 rounded-full bg-found-bg mb-4">
            <Check size={28} class="text-found-text" />
          </div>
          <h2 class="text-lg font-bold mb-1">Password reset</h2>
          <p class="text-sm text-on-surface-variant mb-6">Your password has been reset successfully.</p>
          <button
            onclick={() => navigate('login')}
            class="w-full bg-primary text-on-primary h-12 rounded-lg font-semibold text-sm hover:bg-primary-hover transition-colors"
          >
            {t('auth.sign.in')}
          </button>
        </div>
      {/if}
    </div>
  </div>
</main>