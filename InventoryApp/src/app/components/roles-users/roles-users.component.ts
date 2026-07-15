import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { RoleService } from '../../services/role.service';
import { User, Role } from '../../models/inventory.models';

@Component({
  selector: 'app-roles-users',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './roles-users.component.html',
  styleUrls: ['./roles-users.component.css']
})
export class RolesUsersComponent implements OnInit {
  users: User[] = [];
  roles: Role[] = [];
  
  // Create role form
  newRoleName = '';
  createRoleError = '';
  createRoleSuccess = '';

  // User role change
  roleChangeSuccess = '';
  roleChangeError = '';

  isLoadingUsers = true;
  isLoadingRoles = true;

  constructor(
    private authService: AuthService,
    private roleService: RoleService
  ) {}

  ngOnInit() {
    this.loadUsers();
    this.loadRoles();
  }

  loadUsers() {
    this.isLoadingUsers = true;
    this.authService.getUsers().subscribe({
      next: (data) => {
        try {
          this.users = Array.isArray(data) ? data : [];
        } catch (e) {
          console.error('Error processing users list:', e);
        } finally {
          this.isLoadingUsers = false;
        }
      },
      error: (err) => {
        console.error('Failed to load users:', err);
        this.isLoadingUsers = false;
      }
    });
  }

  loadRoles() {
    this.isLoadingRoles = true;
    this.roleService.getRoles().subscribe({
      next: (data) => {
        try {
          this.roles = Array.isArray(data) ? data : [];
        } catch (e) {
          console.error('Error processing roles list:', e);
        } finally {
          this.isLoadingRoles = false;
        }
      },
      error: (err) => {
        console.error('Failed to load roles:', err);
        this.isLoadingRoles = false;
      }
    });
  }

  onRoleChange(user: User, newRoleIdEvent: any) {
    const newRoleId = parseInt(newRoleIdEvent.target.value, 10);
    this.roleChangeSuccess = '';
    this.roleChangeError = '';

    this.authService.changeUserRole(user.id, newRoleId).subscribe({
      next: () => {
        const role = this.roles.find(r => r.id === newRoleId);
        if (role) {
          user.roleName = role.name;
          user.roleId = role.id;
        }
        this.roleChangeSuccess = `Successfully updated role for user: ${user.username}`;
        setTimeout(() => this.roleChangeSuccess = '', 4000);
      },
      error: (err) => {
        this.roleChangeError = err.error || 'Failed to update user role.';
        setTimeout(() => this.roleChangeError = '', 4000);
        // Reload users to restore visual dropdown state
        this.loadUsers();
      }
    });
  }

  onCreateRole() {
    if (!this.newRoleName.trim()) {
      this.createRoleError = 'Role name cannot be empty.';
      return;
    }

    this.createRoleError = '';
    this.createRoleSuccess = '';

    this.roleService.createRole({ name: this.newRoleName }).subscribe({
      next: (role) => {
        this.roles.push(role);
        this.createRoleSuccess = `Role '${role.name}' created successfully.`;
        this.newRoleName = '';
        setTimeout(() => this.createRoleSuccess = '', 4000);
      },
      error: (err) => {
        this.createRoleError = err.error || 'Failed to create role.';
      }
    });
  }

  onDeleteRole(role: Role) {
    if (confirm(`Are you sure you want to delete the role '${role.name}'?`)) {
      this.roleChangeError = '';
      this.roleChangeSuccess = '';

      this.roleService.deleteRole(role.id).subscribe({
        next: () => {
          this.roles = this.roles.filter(r => r.id !== role.id);
          this.roleChangeSuccess = `Role '${role.name}' deleted successfully.`;
          setTimeout(() => this.roleChangeSuccess = '', 4000);
        },
        error: (err) => {
          this.roleChangeError = err.error || 'Failed to delete role.';
          setTimeout(() => this.roleChangeError = '', 5000);
        }
      });
    }
  }
}
