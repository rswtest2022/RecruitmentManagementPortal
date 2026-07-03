<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

class UserController extends Controller
{
    public function index(Request $request)
    {
        $currentUser = $request->user();
        $query = User::with(['roles', 'permissions', 'parent']);

        if ($currentUser->isSuperAdmin()) {
            // Sees everyone
        } elseif ($currentUser->hasRole('HR Administrator')) {
            $query->whereDoesntHave('roles', function ($q) {
                $q->where('name', 'Super Administrator');
            });
        } else {
            $query->where('parent_id', $currentUser->id);
        }

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%")
                  ->orWhere('phone', 'like', "%{$search}%");
            });
        }
        if ($request->filled('role')) { $query->role($request->role); }
        if ($request->filled('status')) { $query->where('status', $request->status); }

        $users = $query->latest()->paginate($request->get('per_page', 15));
        return response()->json(['success' => true, 'data' => $users, 'assignable_roles' => $currentUser->getAssignableRoles()]);
    }

    public function store(Request $request)
    {
        $currentUser = $request->user();
        $assignableRoles = $currentUser->getAssignableRoles();

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|string|min:8|confirmed',
            'phone' => 'nullable|string|max:20',
            'roles' => 'nullable|array',
            'roles.*' => ['string', Rule::in($assignableRoles)],
            'permissions' => 'nullable|array',
            'permissions.*' => 'exists:permissions,name',
            'status' => 'nullable|in:active,inactive',
        ]);

        $user = User::create([
            'name' => $validated['name'], 'email' => $validated['email'], 'password' => $validated['password'],
            'phone' => $validated['phone'] ?? null, 'status' => $validated['status'] ?? 'active',
            'parent_id' => $currentUser->id,
        ]);

        $roleToAssign = !empty($validated['roles']) ? $validated['roles'][0] : $assignableRoles[count($assignableRoles) - 1];
        $user->assignRole($roleToAssign);
        if (!empty($validated['permissions'])) { $user->givePermissionTo($validated['permissions']); }

        ActivityLog::log('create', 'users', "Created user {$user->name}", ['user_id' => $user->id]);
        return response()->json(['success' => true, 'message' => 'User created successfully', 'data' => $user->load(['roles', 'permissions'])], 201);
    }

    public function show(Request $request, User $user)
    {
        $currentUser = $request->user();
        if (!$currentUser->canManage($user)) {
            return response()->json(['success' => false, 'message' => 'You do not have permission to view this user.'], 403);
        }
        return response()->json(['success' => true, 'data' => $user->load(['roles', 'permissions', 'parent', 'children'])]);
    }

    public function update(Request $request, User $user)
    {
        $currentUser = $request->user();
        if (!$currentUser->canManage($user)) {
            return response()->json(['success' => false, 'message' => 'You do not have permission to edit this user.'], 403);
        }
        $assignableRoles = $currentUser->getAssignableRoles();
        $validated = $request->validate([
            'name' => 'sometimes|string|max:255',
            'email' => ['sometimes', 'email', Rule::unique('users')->ignore($user->id)],
            'phone' => 'sometimes|nullable|string|max:20',
            'password' => 'sometimes|nullable|string|min:8|confirmed',
            'roles' => 'nullable|array',
            'roles.*' => ['string', Rule::in($assignableRoles)],
            'permissions' => 'nullable|array',
            'permissions.*' => 'exists:permissions,name',
            'status' => 'sometimes|in:active,inactive',
        ]);

        $updateData = collect($validated)->except(['roles', 'permissions', 'password'])->toArray();
        if (!empty($validated['password'])) { $updateData['password'] = $validated['password']; }
        $user->update($updateData);
        if (isset($validated['roles']) && !empty($validated['roles'])) { $user->syncRoles($validated['roles']); }
        if (isset($validated['permissions'])) { $user->syncPermissions($validated['permissions']); }

        ActivityLog::log('update', 'users', "Updated user {$user->name}");
        return response()->json(['success' => true, 'message' => 'User updated successfully', 'data' => $user->fresh(['roles', 'permissions'])]);
    }

    public function destroy(Request $request, User $user)
    {
        $currentUser = $request->user();
        if ($user->id === $currentUser->id) { return response()->json(['success' => false, 'message' => 'You cannot delete your own account.'], 403); }
        if (!$currentUser->canManage($user)) { return response()->json(['success' => false, 'message' => 'Permission denied.'], 403); }
        ActivityLog::log('delete', 'users', "Deleted user {$user->name}");
        $user->delete();
        return response()->json(['success' => true, 'message' => 'User deleted successfully']);
    }

    public function lock(Request $request, User $user)
    {
        $currentUser = $request->user();
        if (!$currentUser->canManage($user)) { return response()->json(['success' => false, 'message' => 'Permission denied.'], 403); }
        $request->validate(['locked_reason' => 'nullable|string|max:500']);
        $user->update(['is_locked' => true, 'locked_at' => now(), 'locked_reason' => $request->locked_reason ?? 'Account locked by administrator.', 'status' => 'inactive']);
        $user->tokens()->delete();
        ActivityLog::log('lock', 'users', "Locked user {$user->name}");
        return response()->json(['success' => true, 'message' => 'User locked successfully', 'data' => $user->fresh()]);
    }

    public function unlock(Request $request, User $user)
    {
        $currentUser = $request->user();
        if (!$currentUser->canManage($user)) { return response()->json(['success' => false, 'message' => 'Permission denied.'], 403); }
        $user->update(['is_locked' => false, 'locked_at' => null, 'locked_reason' => null, 'failed_login_attempts' => 0, 'status' => 'active']);
        ActivityLog::log('unlock', 'users', "Unlocked user {$user->name}");
        return response()->json(['success' => true, 'message' => 'User unlocked successfully', 'data' => $user->fresh()]);
    }

    public function resetPassword(Request $request, User $user)
    {
        $currentUser = $request->user();
        if (!$currentUser->canManage($user)) { return response()->json(['success' => false, 'message' => 'Permission denied.'], 403); }
        $request->validate(['password' => 'required|string|min:8|confirmed']);
        $user->update(['password' => $request->password, 'is_locked' => false, 'locked_at' => null, 'failed_login_attempts' => 0]);
        $user->tokens()->delete();
        ActivityLog::log('reset_password', 'users', "Reset password for {$user->name}");
        return response()->json(['success' => true, 'message' => 'Password reset successfully.']);
    }

    public function roles(Request $request)
    {
        $currentUser = $request->user();
        $assignableRoles = $currentUser->getAssignableRoles();
        $roles = Role::with('permissions')->whereIn('name', $assignableRoles)->get();
        $allPermissions = Permission::all()->groupBy(function ($p) {
            $parts = explode(' ', $p->name);
            return $parts[1] ?? 'other';
        });
        return response()->json(['success' => true, 'data' => ['roles' => $roles, 'permissions' => $allPermissions, 'assignable_roles' => $assignableRoles]]);
    }

    public function storeRole(Request $request)
    {
        if (!$request->user()->isSuperAdmin()) { return response()->json(['success' => false, 'message' => 'Only Super Administrator can create roles.'], 403); }
        $validated = $request->validate(['name' => 'required|string|unique:roles,name', 'permissions' => 'nullable|array', 'permissions.*' => 'exists:permissions,name']);
        $role = Role::create(['name' => $validated['name']]);
        if (!empty($validated['permissions'])) { $role->syncPermissions($validated['permissions']); }
        ActivityLog::log('create', 'roles', "Created role {$role->name}");
        return response()->json(['success' => true, 'message' => 'Role created', 'data' => $role->load('permissions')], 201);
    }

    public function updateRole(Request $request, $id)
    {
        if (!$request->user()->isSuperAdmin()) { return response()->json(['success' => false, 'message' => 'Only Super Administrator can edit roles.'], 403); }
        $role = Role::findOrFail($id);
        $validated = $request->validate(['name' => 'sometimes|string|unique:roles,name,' . $id, 'permissions' => 'nullable|array', 'permissions.*' => 'exists:permissions,name']);
        if (isset($validated['name'])) { $role->update(['name' => $validated['name']]); }
        if (isset($validated['permissions'])) { $role->syncPermissions($validated['permissions']); }
        ActivityLog::log('update', 'roles', "Updated role {$role->name}");
        return response()->json(['success' => true, 'message' => 'Role updated', 'data' => $role->fresh('permissions')]);
    }

    public function destroyRole(Request $request, $id)
    {
        if (!$request->user()->isSuperAdmin()) { return response()->json(['success' => false, 'message' => 'Only Super Administrator can delete roles.'], 403); }
        $role = Role::findOrFail($id);
        if (in_array($role->name, ['Super Administrator', 'HR Administrator', 'Recruiter'])) { return response()->json(['success' => false, 'message' => 'Cannot delete system roles.'], 403); }
        $role->delete();
        ActivityLog::log('delete', 'roles', "Deleted role {$role->name}");
        return response()->json(['success' => true, 'message' => 'Role deleted']);
    }

    public function updateRolePermissions(Request $request, $id)
    {
        if (!$request->user()->isSuperAdmin()) { return response()->json(['success' => false, 'message' => 'Only Super Administrator can manage role permissions.'], 403); }
        $role = Role::findOrFail($id);
        $validated = $request->validate(['permissions' => 'required|array', 'permissions.*' => 'exists:permissions,name']);
        $role->syncPermissions($validated['permissions']);
        ActivityLog::log('update_permissions', 'roles', "Updated permissions for role {$role->name}");
        return response()->json(['success' => true, 'message' => 'Role permissions updated', 'data' => $role->fresh('permissions')]);
    }
}