import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import {
	findWranglerConfig,
	getGlobalWranglerConfigPath,
	UserError,
} from "@cloudflare/workers-utils";
import { isValidAuthProfileName } from "./auth-profile";

type ProfilePathMap = {
	version: 1;
	mappings: Record<string, string>;
};

const PROFILE_PATH_MAP_VERSION = 1;
const PROFILE_PATH_MAP_FILE = path.join(
	getGlobalWranglerConfigPath(),
	"config",
	"profiles",
	"paths.json"
);

function normalizeDirectoryPath(dirPath: string): string {
	return path.resolve(dirPath);
}

function readProfilePathMap(): ProfilePathMap {
	try {
		const raw = readFileSync(PROFILE_PATH_MAP_FILE, "utf-8");
		const parsed = JSON.parse(raw) as ProfilePathMap;
		if (parsed?.version !== PROFILE_PATH_MAP_VERSION || !parsed.mappings) {
			return { version: PROFILE_PATH_MAP_VERSION, mappings: {} };
		}
		return parsed;
	} catch {
		return { version: PROFILE_PATH_MAP_VERSION, mappings: {} };
	}
}

function writeProfilePathMap(map: ProfilePathMap): void {
	mkdirSync(path.dirname(PROFILE_PATH_MAP_FILE), { recursive: true });
	writeFileSync(PROFILE_PATH_MAP_FILE, JSON.stringify(map, null, 2));
}

function toDirectoryPath(pathOrDir: string): string {
	const normalized = path.resolve(pathOrDir);
	const basename = path.basename(normalized);
	if (
		basename === "wrangler.toml" ||
		basename === "wrangler.json" ||
		basename === "wrangler.jsonc"
	) {
		return path.dirname(normalized);
	}
	return normalized;
}

export function resolveProfileRootPath(options?: {
	configPath?: string;
	cwd?: string;
}): string {
	if (options?.configPath) {
		return toDirectoryPath(options.configPath);
	}

	const { userConfigPath, configPath } = findWranglerConfig(
		options?.cwd ?? process.cwd(),
		{ useRedirectIfAvailable: true }
	);
	const selectedPath = userConfigPath ?? configPath;
	if (!selectedPath) {
		return normalizeDirectoryPath(options?.cwd ?? process.cwd());
	}
	return toDirectoryPath(selectedPath);
}

export function resolveProfileFromPath(
	referencePath: string | undefined
): string | undefined {
	const map = readProfilePathMap();
	let current = normalizeDirectoryPath(
		toDirectoryPath(referencePath ?? process.cwd())
	);
	while (true) {
		const profile = map.mappings[current];
		if (profile && isValidAuthProfileName(profile)) {
			return profile;
		}
		const parent = path.dirname(current);
		if (parent === current) {
			return undefined;
		}
		current = parent;
	}
}

export function saveProfileMapping(
	profile: string,
	referencePath?: string
): boolean {
	if (!isValidAuthProfileName(profile)) {
		throw new UserError(
			`Invalid Wrangler profile name "${profile}". Use letters, numbers, ".", "_" or "-".`
		);
	}

	const map = readProfilePathMap();
	const resolvedPath = referencePath ?? resolveProfileRootPath();
	map.mappings[normalizeDirectoryPath(toDirectoryPath(resolvedPath))] = profile;
	writeProfilePathMap(map);
	return true;
}
