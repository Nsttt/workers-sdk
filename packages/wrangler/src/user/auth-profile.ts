const PROFILE_NAME_PATTERN = /^[A-Za-z0-9._-]+$/;

let currentProfile: string | undefined;
let currentProfileConfigPath: string | undefined;

export function normalizeAuthProfileName(
	profile: string | undefined
): string | undefined {
	if (profile === undefined) {
		return undefined;
	}
	const trimmed = profile.trim();
	return trimmed === "" ? undefined : trimmed;
}

export function isValidAuthProfileName(profile: string): boolean {
	return (
		PROFILE_NAME_PATTERN.test(profile) && profile !== "." && profile !== ".."
	);
}

export function setAuthProfile(profile: string | undefined): void {
	currentProfile = normalizeAuthProfileName(profile);
}

export function getAuthProfile(): string | undefined {
	return currentProfile;
}

export function setAuthProfileConfigPath(configPath: string | undefined): void {
	currentProfileConfigPath = configPath;
}

export function getAuthProfileConfigPath(): string | undefined {
	return currentProfileConfigPath;
}
