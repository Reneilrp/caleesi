import './App.css';
import { useAppState } from './hooks/useAppState';
import { LoginScreen } from './components/auth/LoginScreen';
import { LandingPage } from './components/landing/LandingPage';
import { Sidebar } from './components/layout/Sidebar';
import { TopHeader } from './components/layout/TopHeader';
import { ParentDashboard } from './components/dashboard/ParentDashboard';
import { TimeCapsuleGallery } from './components/capsule/TimeCapsuleGallery';
import { GiftRegistry } from './components/registry/GiftRegistry';
import { TreasuryLogs } from './components/treasury/TreasuryLogs';
import { GodparentRegistry } from './components/godparents/GodparentRegistry';
import { ParentSettings } from './components/settings/ParentSettings';
import { GodparentSettings } from './components/settings/GodparentSettings';
import { FamilyMessages } from './components/messages/FamilyMessages';

function App() {
  const state = useAppState();

  const {
    activeTab, setActiveTab,
    currentUser, setCurrentUser,
    loginError, isLoggingIn, handleLogin, handleLogout,
    sidebarCollapsed, setSidebarCollapsed,
    settingsAvatarImg, setSettingsAvatarImg,
    settingsAvatar, setSettingsAvatar,
    settingsAge, setSettingsAge,
    settingsBirthDate, setSettingsBirthDate,
    settingsCurrentPassword, setSettingsCurrentPassword,
    settingsNewPassword, setSettingsNewPassword,
    settingsConfirmPassword, setSettingsConfirmPassword,
    settingsTheme, setSettingsTheme,
    settingsPrefEmail, setSettingsPrefEmail,
    settingsPrefDigest, setSettingsPrefDigest,
    settingsPrefMilestones, setSettingsPrefMilestones,
    settingsSuccessMsg, setSettingsSuccessMsg,
    activeSettingsSubTab, setActiveSettingsSubTab,
    gpSettingsAvatarImg, setGpSettingsAvatarImg,
    gpSettingsName, setGpSettingsName,
    gpSettingsAge, setGpSettingsAge,
    gpSettingsBirthDate, setGpSettingsBirthDate,
    gpSettingsCurrentPassword, setGpSettingsCurrentPassword,
    gpSettingsNewPassword, setGpSettingsNewPassword,
    gpSettingsConfirmPassword, setGpSettingsConfirmPassword,
    gpSettingsTheme, setGpSettingsTheme,
    gpSettingsPrefDeposit, setGpSettingsPrefDeposit,
    gpSettingsPrefRegistry, setGpSettingsPrefRegistry,
    gpSettingsSuccessMsg, setGpSettingsSuccessMsg,
    activeGpSettingsSubTab, setActiveGpSettingsSubTab,
    paymentMethods, setPaymentMethods,
    newPmType, setNewPmType,
    newPmName, setNewPmName,
    newPmIdentifier, setNewPmIdentifier,
    newPmDetail, setNewPmDetail,
    showAddPaymentForm, setShowAddPaymentForm,
    handleAddPaymentMethod,
    handleRemovePaymentMethod, handleUpdateProfile, handleChangePassword,
    ageString,
    memories,
    growthMeasurements,
    growthError, addGrowthMeasurement,
    activeEraFilter, setActiveEraFilter,
    showAddGpForm, setShowAddGpForm,
    selectedGodparentDetails, setSelectedGodparentDetails,
    showAddExpenseForm, setShowAddExpenseForm,
    showAddRegistryForm, setShowAddRegistryForm,
    showAddCapsuleForm, setShowAddCapsuleForm,
    gifts,
    transactions,
    godparents,
    messages, conversations, loadConversations, loadConversationMessages, sendConversationMessage, createConversation,
    activityLogs,
    newMemTitle, setNewMemTitle,
    newMemType, setNewMemType,
    newMemEra, setNewMemEra,
    newMemDate, setNewMemDate,
    newMemFile, setNewMemFile,
    handleUploadMemory,
    newGiftName, setNewGiftName,
    newGiftPrice, setNewGiftPrice,
    newGiftLink, setNewGiftLink,
    newGiftEvent, setNewGiftEvent,
    handleAddGift,
    handleClaimGift,
    newExpAmount, setNewExpAmount,
    newExpFund, setNewExpFund,
    newExpDesc, setNewExpDesc,
    handleLogExpense,
    newContributionAmount, setNewContributionAmount, newContributionFund, setNewContributionFund,
    newContributionNotes, setNewContributionNotes, handleAddContribution,
    gpName, setGpName,
    gpEmail, setGpEmail,
    gpPassword, setGpPassword,
    gpRole, setGpRole,
    gpLoading,
    gpSuccessMsg, setGpSuccessMsg,
    gpAvatarImg, setGpAvatarImg,
    handleCreateGodparent,
    collegeBalance, birthdayBalance, clothingBalance, totalVillageBalance
  } = state;

  // ── Login Screen ──────────────────────────────────────────────────────────
  if (!currentUser) {
    return <LoginScreen onLogin={handleLogin} loginError={loginError} isLoggingIn={isLoggingIn} />;
  }

  // ── Main App Shell (Sidebar + TopHeader + Content) ─────────────────────────
  return (
    <div className="app-container">
      {/* Sidebar Navigation */}
      <Sidebar
        currentUser={currentUser}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onLogout={handleLogout}
        sidebarCollapsed={sidebarCollapsed}
        setSidebarCollapsed={setSidebarCollapsed}
        settingsAvatarImg={settingsAvatarImg}
        settingsAvatar={settingsAvatar}
        gpSettingsAvatarImg={gpSettingsAvatarImg}
      />

      {/* Main Panel Viewport */}
      <main className="main-content">

        {/* Top bar header */}
        <TopHeader
          currentUser={currentUser}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
        />

        {/* Viewport content */}
        <div className="viewport-padding">

          {activeTab === 'landing' && (
            <LandingPage
              currentUser={currentUser}
              onLogout={handleLogout}
              setActiveTab={setActiveTab}
              ageString={ageString}
              memories={memories}
              growthMeasurements={growthMeasurements}
              onAddGrowth={addGrowthMeasurement}
              growthError={growthError}
              paymentMethods={paymentMethods}
              collegeBalance={collegeBalance}
              birthdayBalance={birthdayBalance}
              clothingBalance={clothingBalance}
              showHeader={false}
            />
          )}

          {/* Tab: Parent Dashboard */}
          {activeTab === 'dashboard' && currentUser.role === 'parent' && (
            <ParentDashboard
              memories={memories}
              gifts={gifts}
              godparents={godparents}
              activityLogs={activityLogs}
              totalVillageBalance={totalVillageBalance}
              setActiveTab={setActiveTab}
            />
          )}

          {/* Tab: Time Capsule Gallery */}
          {activeTab === 'capsule' && (
            <TimeCapsuleGallery
              currentUser={currentUser}
              memories={memories}
              activeEraFilter={activeEraFilter}
              setActiveEraFilter={setActiveEraFilter}
              showAddCapsuleForm={showAddCapsuleForm}
              setShowAddCapsuleForm={setShowAddCapsuleForm}
              newMemTitle={newMemTitle}
              setNewMemTitle={setNewMemTitle}
              newMemType={newMemType}
              setNewMemType={setNewMemType}
              newMemEra={newMemEra}
              setNewMemEra={setNewMemEra}
              newMemDate={newMemDate}
              setNewMemDate={setNewMemDate}
              newMemFile={newMemFile}
              setNewMemFile={setNewMemFile}
              handleUploadMemory={handleUploadMemory}
            />
          )}

          {/* Tab: Gift Registry */}
          {activeTab === 'registry' && (
            <GiftRegistry
              currentUser={currentUser}
              gifts={gifts}
              showAddRegistryForm={showAddRegistryForm}
              setShowAddRegistryForm={setShowAddRegistryForm}
              newGiftName={newGiftName}
              setNewGiftName={setNewGiftName}
              newGiftPrice={newGiftPrice}
              setNewGiftPrice={setNewGiftPrice}
              newGiftLink={newGiftLink}
              setNewGiftLink={setNewGiftLink}
              newGiftEvent={newGiftEvent}
              setNewGiftEvent={setNewGiftEvent}
              handleAddGift={handleAddGift}
              handleClaimGift={handleClaimGift}
            />
          )}

          {/* Tab: Treasury Logs */}
          {activeTab === 'treasury' && (
            <TreasuryLogs
              currentUser={currentUser}
              transactions={transactions}
              paymentMethods={paymentMethods}
              collegeBalance={collegeBalance}
              birthdayBalance={birthdayBalance}
              clothingBalance={clothingBalance}
              showAddExpenseForm={showAddExpenseForm}
              setShowAddExpenseForm={setShowAddExpenseForm}
              newExpAmount={newExpAmount}
              setNewExpAmount={setNewExpAmount}
              newExpFund={newExpFund}
              setNewExpFund={setNewExpFund}
              newExpDesc={newExpDesc}
              setNewExpDesc={setNewExpDesc}
              handleLogExpense={handleLogExpense}
              newContributionAmount={newContributionAmount}
              setNewContributionAmount={setNewContributionAmount}
              newContributionFund={newContributionFund}
              setNewContributionFund={setNewContributionFund}
              newContributionNotes={newContributionNotes}
              setNewContributionNotes={setNewContributionNotes}
              handleAddContribution={handleAddContribution}
            />
          )}

          {activeTab === 'messages' && (
            <FamilyMessages
              currentUser={currentUser}
              conversations={conversations}
              messages={messages}
              onLoad={loadConversations}
              onLoadMessages={loadConversationMessages}
              onSend={sendConversationMessage}
              onCreate={createConversation}
            />
          )}

          {/* Tab: Godparent Registry (Parent only) */}
          {activeTab === 'godparents' && currentUser.role === 'parent' && (
            <GodparentRegistry
              godparents={godparents}
              transactions={transactions}
              showAddGpForm={showAddGpForm}
              setShowAddGpForm={setShowAddGpForm}
              selectedGodparentDetails={selectedGodparentDetails}
              setSelectedGodparentDetails={setSelectedGodparentDetails}
              gpName={gpName}
              setGpName={setGpName}
              gpEmail={gpEmail}
              setGpEmail={setGpEmail}
              gpPassword={gpPassword}
              setGpPassword={setGpPassword}
              gpRole={gpRole}
              setGpRole={setGpRole}
              gpLoading={gpLoading}
              gpSuccessMsg={gpSuccessMsg}
              setGpSuccessMsg={setGpSuccessMsg}
              gpAvatarImg={gpAvatarImg}
              setGpAvatarImg={setGpAvatarImg}
              handleCreateGodparent={handleCreateGodparent}
            />
          )}

          {/* Tab: Settings (Parent) */}
          {activeTab === 'settings' && currentUser.role === 'parent' && (
            <ParentSettings
              currentUser={currentUser}
              setCurrentUser={setCurrentUser}
              activeSettingsSubTab={activeSettingsSubTab}
              setActiveSettingsSubTab={setActiveSettingsSubTab}
              settingsAge={settingsAge}
              setSettingsAge={setSettingsAge}
              settingsBirthDate={settingsBirthDate}
              setSettingsBirthDate={setSettingsBirthDate}
              settingsAvatar={settingsAvatar}
              setSettingsAvatar={setSettingsAvatar}
              settingsAvatarImg={settingsAvatarImg}
              setSettingsAvatarImg={setSettingsAvatarImg}
              settingsCurrentPassword={settingsCurrentPassword}
              setSettingsCurrentPassword={setSettingsCurrentPassword}
              settingsNewPassword={settingsNewPassword}
              setSettingsNewPassword={setSettingsNewPassword}
              settingsConfirmPassword={settingsConfirmPassword}
              setSettingsConfirmPassword={setSettingsConfirmPassword}
              settingsTheme={settingsTheme}
              setSettingsTheme={setSettingsTheme}
              settingsPrefEmail={settingsPrefEmail}
              setSettingsPrefEmail={setSettingsPrefEmail}
              settingsPrefDigest={settingsPrefDigest}
              setSettingsPrefDigest={setSettingsPrefDigest}
              settingsPrefMilestones={settingsPrefMilestones}
              setSettingsPrefMilestones={setSettingsPrefMilestones}
              settingsSuccessMsg={settingsSuccessMsg}
              setSettingsSuccessMsg={setSettingsSuccessMsg}
              paymentMethods={paymentMethods}
              setPaymentMethods={setPaymentMethods}
              newPmType={newPmType}
              setNewPmType={setNewPmType}
              newPmName={newPmName}
              setNewPmName={setNewPmName}
              newPmIdentifier={newPmIdentifier}
              setNewPmIdentifier={setNewPmIdentifier}
              newPmDetail={newPmDetail}
              setNewPmDetail={setNewPmDetail}
              showAddPaymentForm={showAddPaymentForm}
              setShowAddPaymentForm={setShowAddPaymentForm}
              handleAddPaymentMethod={handleAddPaymentMethod}
              onRemovePaymentMethod={handleRemovePaymentMethod}
              onUpdateProfile={handleUpdateProfile}
              onChangePassword={handleChangePassword}
            />
          )}

          {/* Tab: Settings (Godparent) */}
          {activeTab === 'settings' && currentUser.role === 'godparent' && (
            <GodparentSettings
              activeGpSettingsSubTab={activeGpSettingsSubTab}
              setActiveGpSettingsSubTab={setActiveGpSettingsSubTab}
              gpSettingsAvatarImg={gpSettingsAvatarImg}
              setGpSettingsAvatarImg={setGpSettingsAvatarImg}
              gpSettingsName={gpSettingsName}
              setGpSettingsName={setGpSettingsName}
              gpSettingsAge={gpSettingsAge}
              setGpSettingsAge={setGpSettingsAge}
              gpSettingsBirthDate={gpSettingsBirthDate}
              setGpSettingsBirthDate={setGpSettingsBirthDate}
              gpSettingsCurrentPassword={gpSettingsCurrentPassword}
              setGpSettingsCurrentPassword={setGpSettingsCurrentPassword}
              gpSettingsNewPassword={gpSettingsNewPassword}
              setGpSettingsNewPassword={setGpSettingsNewPassword}
              gpSettingsConfirmPassword={gpSettingsConfirmPassword}
              setGpSettingsConfirmPassword={setGpSettingsConfirmPassword}
              gpSettingsTheme={gpSettingsTheme}
              setGpSettingsTheme={setGpSettingsTheme}
              gpSettingsPrefDeposit={gpSettingsPrefDeposit}
              setGpSettingsPrefDeposit={setGpSettingsPrefDeposit}
              gpSettingsPrefRegistry={gpSettingsPrefRegistry}
              setGpSettingsPrefRegistry={setGpSettingsPrefRegistry}
              gpSettingsSuccessMsg={gpSettingsSuccessMsg}
              setGpSettingsSuccessMsg={setGpSettingsSuccessMsg}
            />
          )}

        </div>
      </main>
    </div>
  );
}

export default App;
