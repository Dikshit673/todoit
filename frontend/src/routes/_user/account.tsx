import { useForm } from '@tanstack/react-form';
import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { ArrowLeft, LogOut, UserCircle } from 'lucide-react';
import { z } from 'zod';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { toast } from '@/components/ui/toast';
import { PasswordInput } from '@/features/auth/components/shared/PasswordInput';
import { useAuth } from '@/features/auth/contexts/auth-context';

export const Route = createFileRoute('/_user/account')({
  component: RouteComponent,
});

const profileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, { message: 'Name must be at least 2 characters long' }),
  email: z
    .email('Enter a valid email address')
    .trim()
    .nonempty('Email is required'),
});

const passwordSchema = z
  .object({
    currentPassword: z
      .string()
      .min(1, { message: 'Current password is required' }),
    newPassword: z
      .string()
      .trim()
      .min(8, { message: 'Password must be at least 8 characters long' })
      .max(50, { message: 'Password exceeds 50 characters' }),
    confirmPassword: z
      .string()
      .trim()
      .min(8, { message: 'Password must be at least 8 characters long' })
      .max(50, { message: 'Password exceeds 50 characters' }),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'New password and confirmation do not match',
    path: ['confirmPassword'],
  });

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function RouteComponent() {
  const { user, updateProfile, changePassword, logout } = useAuth();
  const navigate = useNavigate();

  const profileForm = useForm({
    defaultValues: {
      name: user?.name ?? '',
      email: user?.email ?? '',
    },
    validators: {
      onSubmit: profileSchema,
    },
    onSubmit: async ({ value }) => {
      try {
        await updateProfile({ name: value.name, email: value.email });
        toast.add({
          type: 'success',
          title: 'Profile updated',
        });
      } catch (error) {
        toast.add({
          type: 'error',
          title:
            error instanceof Error
              ? error.message
              : 'Failed to update profile.',
        });
      }
    },
  });

  const passwordForm = useForm({
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
    validators: {
      onSubmit: passwordSchema,
    },
    onSubmit: async ({ value }) => {
      try {
        await changePassword({
          currentPassword: value.currentPassword,
          newPassword: value.newPassword,
        });
        passwordForm.reset();
        toast.add({
          type: 'success',
          title: 'Password changed successfully',
        });
      } catch (error) {
        toast.add({
          type: 'error',
          title:
            error instanceof Error
              ? error.message
              : 'Failed to change password.',
        });
      }
    },
  });

  const handleLogout = async () => {
    await logout();
    toast.add({
      type: 'success',
      title: 'Signed out',
    });
    await navigate({ to: '/login' });
  };

  return (
    <div className='flex h-full min-h-0 flex-col overflow-hidden'>
      <header className='flex h-14 shrink-0 items-center justify-between gap-3 border-b px-4'>
        <div className='flex items-center gap-2.5'>
          <SidebarTrigger />
          <UserCircle className='text-muted-foreground size-5' />
          <h1 className='text-lg font-semibold'>Account</h1>
        </div>
        <Button
          variant='ghost'
          size='sm'
          onClick={() => navigate({ to: '/dashboard' })}
        >
          <ArrowLeft />
          <span>Back to tasks</span>
        </Button>
      </header>

      <ScrollArea
        direction='y'
        thumb='primary'
        track='transparent'
        className='min-h-0 flex-1'
      >
        <div className='mx-auto flex w-full max-w-2xl flex-col gap-6 p-4 md:p-6'>
          <Card>
            <CardHeader>
              <div className='flex items-center gap-3'>
                <Avatar size='lg' className='rounded-lg'>
                  <AvatarImage src={user?.avatar} alt={user?.name} />
                  <AvatarFallback className='rounded-lg'>
                    {getInitials(user?.name ?? 'User')}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <CardTitle>Profile</CardTitle>
                  <CardDescription>
                    Update your display name and email address
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <form
                noValidate
                onSubmit={(e) => {
                  e.preventDefault();
                  profileForm.handleSubmit();
                }}
              >
                <FieldGroup>
                  <profileForm.Field name='name'>
                    {(field) => {
                      const isInvalid =
                        field.state.meta.isTouched && !field.state.meta.isValid;
                      return (
                        <Field className='gap-2' data-invalid={isInvalid}>
                          <FieldLabel htmlFor='account-name'>
                            Full Name
                          </FieldLabel>
                          <Input
                            id='account-name'
                            value={field.state.value}
                            onBlur={field.handleBlur}
                            onChange={(e) => field.handleChange(e.target.value)}
                            aria-invalid={isInvalid}
                          />
                          {isInvalid && (
                            <FieldError errors={field.state.meta.errors} />
                          )}
                        </Field>
                      );
                    }}
                  </profileForm.Field>

                  <profileForm.Field name='email'>
                    {(field) => {
                      const isInvalid =
                        field.state.meta.isTouched && !field.state.meta.isValid;
                      return (
                        <Field className='gap-2' data-invalid={isInvalid}>
                          <FieldLabel htmlFor='account-email'>Email</FieldLabel>
                          <Input
                            id='account-email'
                            type='email'
                            value={field.state.value}
                            onBlur={field.handleBlur}
                            onChange={(e) => field.handleChange(e.target.value)}
                            aria-invalid={isInvalid}
                          />
                          {isInvalid && (
                            <FieldError errors={field.state.meta.errors} />
                          )}
                        </Field>
                      );
                    }}
                  </profileForm.Field>

                  <div>
                    <profileForm.Subscribe
                      selector={(state) => state.isSubmitting}
                    >
                      {(isSubmitting) => (
                        <Button type='submit' disabled={isSubmitting}>
                          {isSubmitting ? 'Saving...' : 'Save profile'}
                        </Button>
                      )}
                    </profileForm.Subscribe>
                  </div>
                </FieldGroup>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Change password</CardTitle>
              <CardDescription>
                Keep your account secure with a strong password
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form
                noValidate
                onSubmit={(e) => {
                  e.preventDefault();
                  passwordForm.handleSubmit();
                }}
              >
                <FieldGroup>
                  <passwordForm.Field name='currentPassword'>
                    {(field) => {
                      const isInvalid =
                        field.state.meta.isTouched && !field.state.meta.isValid;
                      return (
                        <Field className='gap-2' data-invalid={isInvalid}>
                          <FieldLabel htmlFor='account-current-password'>
                            Current Password
                          </FieldLabel>
                          <PasswordInput
                            id='account-current-password'
                            value={field.state.value}
                            onBlur={field.handleBlur}
                            onChange={(e) => field.handleChange(e.target.value)}
                            aria-invalid={isInvalid}
                            autoComplete='current-password'
                          />
                          {isInvalid && (
                            <FieldError errors={field.state.meta.errors} />
                          )}
                        </Field>
                      );
                    }}
                  </passwordForm.Field>

                  <passwordForm.Field name='newPassword'>
                    {(field) => {
                      const isInvalid =
                        field.state.meta.isTouched && !field.state.meta.isValid;
                      return (
                        <Field className='gap-2' data-invalid={isInvalid}>
                          <FieldLabel htmlFor='account-new-password'>
                            New Password
                          </FieldLabel>
                          <PasswordInput
                            id='account-new-password'
                            value={field.state.value}
                            onBlur={field.handleBlur}
                            onChange={(e) => field.handleChange(e.target.value)}
                            aria-invalid={isInvalid}
                            autoComplete='new-password'
                          />
                          {isInvalid && (
                            <FieldError errors={field.state.meta.errors} />
                          )}
                        </Field>
                      );
                    }}
                  </passwordForm.Field>

                  <passwordForm.Field name='confirmPassword'>
                    {(field) => {
                      const isInvalid =
                        field.state.meta.isTouched && !field.state.meta.isValid;
                      return (
                        <Field className='gap-2' data-invalid={isInvalid}>
                          <FieldLabel htmlFor='account-confirm-password'>
                            Confirm New Password
                          </FieldLabel>
                          <PasswordInput
                            id='account-confirm-password'
                            value={field.state.value}
                            onBlur={field.handleBlur}
                            onChange={(e) => field.handleChange(e.target.value)}
                            aria-invalid={isInvalid}
                            autoComplete='new-password'
                          />
                          {isInvalid && (
                            <FieldError errors={field.state.meta.errors} />
                          )}
                        </Field>
                      );
                    }}
                  </passwordForm.Field>

                  <div>
                    <passwordForm.Subscribe
                      selector={(state) => state.isSubmitting}
                    >
                      {(isSubmitting) => (
                        <Button type='submit' disabled={isSubmitting}>
                          {isSubmitting ? 'Updating...' : 'Update password'}
                        </Button>
                      )}
                    </passwordForm.Subscribe>
                  </div>
                </FieldGroup>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Session</CardTitle>
              <CardDescription>
                Sign out from your current session on this device
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant='destructive' onClick={handleLogout}>
                <LogOut />
                <span>Log out</span>
              </Button>
            </CardContent>
          </Card>
        </div>
      </ScrollArea>
    </div>
  );
}
