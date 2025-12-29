import { runInTempDir as runInTempDirCommon } from "@cloudflare/workers-utils/test-helpers";
import { beforeEach } from "vitest";
import { reinitialiseAuthTokens } from "../../user";
import { setAuthProfile, setAuthProfileConfigPath } from "../../user/auth-profile";

export function runInTempDir(options?: { homedir: string }) {
	runInTempDirCommon(options);
	beforeEach(() => {
		setAuthProfile(undefined);
		setAuthProfileConfigPath(undefined);
		// Now that we have changed the home directory location, we must reinitialize the user auth state
		reinitialiseAuthTokens();
	});
}
