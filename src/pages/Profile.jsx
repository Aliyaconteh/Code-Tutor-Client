import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { profileService } from '../services/profile';
import toast from 'react-hot-toast';
import { Card, CardHeader, CardContent } from '../components/Common/Card';
import { Button } from '../components/Common/Button';
import { Input } from '../components/Common/Input';
import { Modal } from '../components/Common/Modal';
import { UserAvatar } from '../components/Common/UserAvatar';
import { cn } from '../utils/helpers';
import {
  User,
  Mail,
  Lock,
  Shield,
  Trash2,
  Eye,
  EyeOff,
  AlertTriangle,
  CheckCircle,
} from 'lucide-react';

const profileTabs = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'security', label: 'Security', icon: Shield },
  { id: 'danger', label: 'Danger Zone', icon: Trash2, variant: 'danger' },
];

const validTabIds = profileTabs.map((tab) => tab.id);

export default function Profile() {
  const { user, updateProfile, logout } = useAuth();
  const [searchParams] = useSearchParams();
  const initialTab = searchParams.get('tab');
  const [activeTab, setActiveTab] = useState(validTabIds.includes(initialTab) ? initialTab : 'profile');
  const [profileData, setProfileData] = useState({ name: '', avatar_url: '' });
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [saving, setSaving] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [avatarPreviewError, setAvatarPreviewError] = useState(false);

  const activeTabMeta = profileTabs.find((tab) => tab.id === activeTab);

  // Load user data into profile form
  useEffect(() => {
    if (user) {
      setProfileData({
        name: user.name || '',
        avatar_url: user.avatar_url || '',
      });
    }
  }, [user]);

  const handleProfileSave = async () => {
    setSaving(true);
    try {
      await updateProfile(profileData);
      toast.success('Profile updated successfully');
    } catch (error) {
      toast.error('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async () => {
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    if (passwordData.newPassword.length < 8) {
      toast.error('New password must be at least 8 characters');
      return;
    }
    setChangingPassword(true);
    try {
      await profileService.changePassword(
        passwordData.currentPassword,
        passwordData.newPassword
      );
      toast.success('Password changed successfully');
      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });
    } catch (error) {
      toast.error(error.message || 'Failed to change password');
    } finally {
      setChangingPassword(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (deleteConfirm !== 'DELETE') {
      toast.error('Please type DELETE to confirm');
      return;
    }
    setDeleting(true);
    try {
      await profileService.deleteAccount(passwordData.currentPassword);
      toast.success('Account deleted');
      logout();
    } catch (error) {
      toast.error(error.message || 'Failed to delete account');
    } finally {
      setDeleting(false);
      setDeleteModalOpen(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto w-full space-y-4 sm:space-y-6 px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-dark-900 dark:text-dark-100">
          Profile Settings
        </h1>
        <p className="text-sm sm:text-base text-dark-600 dark:text-dark-400 mt-1">
          Manage your account settings and preferences
        </p>
      </div>

      <div className="flex flex-col md:flex-row gap-4 sm:gap-6">
        {/* Tab navigation: horizontal scrollable pills on mobile, vertical list on desktop */}
        <Card className="md:w-64 flex-shrink-0">
          <div className="p-2 sm:p-4">
            <nav
              className="flex md:flex-col gap-1 overflow-x-auto md:overflow-visible -mx-2 px-2 md:mx-0 md:px-0 scrollbar-hide"
              aria-label="Profile settings sections"
            >
              {profileTabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={cn(
                      'flex items-center gap-2 md:gap-3 px-3 py-2.5 md:py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap flex-shrink-0 md:w-full touch-manipulation',
                      isActive
                        ? 'bg-primary-50 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300'
                        : 'text-dark-600 hover:text-dark-900 hover:bg-dark-100 dark:text-dark-400 dark:hover:text-dark-100 dark:hover:bg-dark-800',
                      tab.variant === 'danger' &&
                        !isActive &&
                        'text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20'
                    )}
                  >
                    <Icon className="h-5 w-5 flex-shrink-0" />
                    <span className="md:inline">{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </Card>

        <Card className="flex-1 min-w-0">
          <CardHeader
            title={
              activeTabMeta?.label === 'Profile'
                ? 'Profile Information'
                : activeTabMeta?.label === 'Security'
                ? 'Security'
                : 'Danger Zone'
            }
            description={
              activeTab === 'profile'
                ? 'Update your personal information'
                : activeTab === 'security'
                ? 'Change your password and manage security settings'
                : 'Irreversible and destructive actions'
            }
          />
          <CardContent className="p-4 sm:p-6">
            {activeTab === 'profile' && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row items-center sm:items-center gap-4 text-center sm:text-left">
                  <UserAvatar user={user} size="lg" />
                  <div className="min-w-0">
                    <h3 className="font-medium text-dark-900 dark:text-dark-100 truncate">
                      {user?.name}
                    </h3>
                    <p className="text-sm text-dark-500 dark:text-dark-400 truncate">
                      {user?.email}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Full Name"
                    value={profileData.name}
                    onChange={(e) =>
                      setProfileData((prev) => ({ ...prev, name: e.target.value }))
                    }
                    placeholder="John Doe"
                    leftIcon={<User className="h-5 w-5" />}
                  />
                  <Input
                    label="Email"
                    value={user?.email || ''}
                    disabled
                    leftIcon={<Mail className="h-5 w-5" />}
                  />
                </div>

                {/* Avatar URL Input */}
                <div>
                  <label htmlFor="avatar-url-input" className="block text-sm font-medium text-dark-700 dark:text-dark-300 mb-1">
                    Avatar URL
                  </label>
                  <div className="flex items-end gap-4">
                    <div className="flex-1">
                      <Input
                        id="avatar-url-input"
                        value={profileData.avatar_url}
                        onChange={(e) => {
                          setProfileData((prev) => ({ ...prev, avatar_url: e.target.value }));
                          setAvatarPreviewError(false);
                        }}
                        placeholder="https://example.com/avatar.png"
                        leftIcon={<User className="h-5 w-5" />}
                      />
                    </div>
                    {profileData.avatar_url && (
                      <div className="h-12 w-12 rounded-full bg-dark-100 dark:bg-dark-800 flex items-center justify-center flex-shrink-0 overflow-hidden">
                        {avatarPreviewError ? (
                          <AlertTriangle className="h-5 w-5 text-dark-400" />
                        ) : (
                          <img
                            key={profileData.avatar_url}
                            src={profileData.avatar_url}
                            alt="Avatar Preview"
                            onError={() => setAvatarPreviewError(true)}
                            className="h-full w-full object-cover"
                          />
                        )}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex justify-end">
                  <Button
                    onClick={handleProfileSave}
                    loading={saving}
                    leftIcon={<CheckCircle className="h-4 w-4" />}
                    className="w-full sm:w-auto"
                  >
                    Save Changes
                  </Button>
                </div>
              </div>
            )}

            {activeTab === 'security' && (
              <div className="space-y-6">
                <div className="p-4 rounded-lg bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800">
                  <div className="flex items-start sm:items-center gap-3">
                    <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5 sm:mt-0" />
                    <div>
                      <h4 className="font-medium text-green-900 dark:text-green-100">
                        Account Secure
                      </h4>
                      <p className="text-sm text-green-700 dark:text-green-300">
                        Your account is protected with secure authentication
                      </p>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium text-dark-900 dark:text-dark-100 mb-4">
                    Change Password
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="relative sm:col-span-2">
                      <Input
                        label="Current Password"
                        type={showCurrentPassword ? 'text' : 'password'}
                        value={passwordData.currentPassword}
                        onChange={(e) =>
                          setPasswordData((prev) => ({
                            ...prev,
                            currentPassword: e.target.value,
                          }))
                        }
                        placeholder="••••••••"
                        leftIcon={<Lock className="h-5 w-5" />}
                      />
                      <button
                        type="button"
                        onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                        aria-label={showCurrentPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-3 top-[38px] text-dark-400 hover:text-dark-600 dark:hover:text-dark-300"
                      >
                        {showCurrentPassword ? (
                          <EyeOff className="h-5 w-5" />
                        ) : (
                          <Eye className="h-5 w-5" />
                        )}
                      </button>
                    </div>
                    <div className="relative">
                      <Input
                        label="New Password"
                        type={showNewPassword ? 'text' : 'password'}
                        value={passwordData.newPassword}
                        onChange={(e) =>
                          setPasswordData((prev) => ({
                            ...prev,
                            newPassword: e.target.value,
                          }))
                        }
                        placeholder="••••••••"
                        leftIcon={<Lock className="h-5 w-5" />}
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPassword(!showNewPassword)}
                        aria-label={showNewPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-3 top-[38px] text-dark-400 hover:text-dark-600 dark:hover:text-dark-300"
                      >
                        {showNewPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                      </button>
                    </div>
                    <div className="relative">
                      <Input
                        label="Confirm New Password"
                        type={showConfirmPassword ? 'text' : 'password'}
                        value={passwordData.confirmPassword}
                        onChange={(e) =>
                          setPasswordData((prev) => ({
                            ...prev,
                            confirmPassword: e.target.value,
                          }))
                        }
                        placeholder="••••••••"
                        leftIcon={<Lock className="h-5 w-5" />}
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-3 top-[38px] text-dark-400 hover:text-dark-600 dark:hover:text-dark-300"
                      >
                        {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                      </button>
                    </div>
                  </div>
                  <div className="flex justify-end mt-4">
                    <Button
                      onClick={handlePasswordChange}
                      loading={changingPassword}
                      leftIcon={<Lock className="h-4 w-4" />}
                      className="w-full sm:w-auto"
                    >
                      Change Password
                    </Button>
                  </div>
                </div>

                <div className="pt-6 border-t border-dark-200 dark:border-dark-700">
                  <h4 className="font-medium text-dark-900 dark:text-dark-100 mb-4">
                    Sessions
                  </h4>
                  <Button
                    variant="outline"
                    onClick={logout}
                    leftIcon={<Shield className="h-4 w-4" />}
                    className="w-full sm:w-auto"
                  >
                    Log out of all sessions
                  </Button>
                </div>
              </div>
            )}

            {activeTab === 'danger' && (
              <div className="space-y-6">
                <div className="p-4 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800">
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="h-5 w-5 text-red-500 mt-0.5 flex-shrink-0" />
                    <div>
                      <h4 className="font-medium text-red-900 dark:text-red-100">
                        Danger Zone
                      </h4>
                      <p className="text-sm text-red-700 dark:text-red-300 mt-1">
                        Once you delete your account, there is no going back. Please be certain.
                      </p>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium text-dark-900 dark:text-dark-100 mb-4">
                    Delete Account
                  </h4>
                  <p className="text-dark-600 dark:text-dark-400 mb-4">
                    Permanently delete your account and all associated data including analyses,
                    chat history, and settings.
                  </p>
                  <div className="flex justify-end">
                    <Button
                      variant="danger"
                      onClick={() => setDeleteModalOpen(true)}
                      leftIcon={<Trash2 className="h-4 w-4" />}
                      className="w-full sm:w-auto bg-red-600 hover:bg-red-700"
                    >
                      Delete Account Permanently
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Delete account confirmation modal */}
      <Modal
        isOpen={deleteModalOpen}
        onClose={() => {
          setDeleteModalOpen(false);
          setDeleteConfirm('');
        }}
        title="Delete account"
      >
        <div className="space-y-4">
          <div className="flex items-start gap-3 p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800">
            <AlertTriangle className="h-5 w-5 text-red-500 mt-0.5 flex-shrink-0" />
            <p className="text-sm text-red-700 dark:text-red-300">
              This action is permanent and cannot be undone. All your data will be erased.
            </p>
          </div>

          <div className="relative">
            <Input
              label="Current Password"
              type={showCurrentPassword ? 'text' : 'password'}
              value={passwordData.currentPassword}
              onChange={(e) =>
                setPasswordData((prev) => ({
                  ...prev,
                  currentPassword: e.target.value,
                }))
              }
              placeholder="••••••••"
              leftIcon={<Lock className="h-5 w-5" />}
            />
            <button
              type="button"
              onClick={() => setShowCurrentPassword(!showCurrentPassword)}
              aria-label={showCurrentPassword ? 'Hide password' : 'Show password'}
              className="absolute right-3 top-[38px] text-dark-400 hover:text-dark-600 dark:hover:text-dark-300"
            >
              {showCurrentPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
            </button>
          </div>

          <Input
            label="Type DELETE to confirm"
            value={deleteConfirm}
            onChange={(e) => setDeleteConfirm(e.target.value)}
            placeholder="DELETE"
            leftIcon={<AlertTriangle className="h-5 w-5 text-red-500" />}
          />

          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-2">
            <Button
              variant="outline"
              onClick={() => {
                setDeleteModalOpen(false);
                setDeleteConfirm('');
              }}
              className="w-full sm:w-auto"
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={handleDeleteAccount}
              loading={deleting}
              leftIcon={<Trash2 className="h-4 w-4" />}
              className="w-full sm:w-auto bg-red-600 hover:bg-red-700"
            >
              Delete Account Permanently
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}