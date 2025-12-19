import { ForgotPasswordGetOtpForm } from "./_components/forgot-password-get-otp-form";

const ForgotPasswordPage = () => {
  return (
    // Áp dụng nền tối cho toàn bộ trang
    <div className="flex min-h-screen w-full items-center justify-center p-6 md:p-10 bg-gray-900"> 
      <div className="w-full max-w-sm">
        <ForgotPasswordGetOtpForm />
      </div>
    </div>
  );
};

export default ForgotPasswordPage;