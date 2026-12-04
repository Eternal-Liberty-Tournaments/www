import AccountPanel from "@/features/account/AccountPanel";

export const metadata = { title: "Account · Eternal Liberty" };

export default function AccountPage() {
  return (
    <div className="container page">
      <div className="script">Your account</div>
      <h1 className="h-page" style={{ marginBottom: 28 }}>Account</h1>
      <AccountPanel />
    </div>
  );
}
