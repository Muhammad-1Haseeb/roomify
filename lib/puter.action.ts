import puter from "@heyputer/puter.js";
import { getOrCreateHostingConfig, uploadImageToHosting } from "./puter.hosting";
import { isHostedUrl } from "./utils";
import { PUTER_WORKER_URL } from "./constants";

export interface ActionResponse<T> {
    success: boolean;
    data?: T;
    error?: string;
}

export const signIn = async () => await puter.auth.signIn();

export const signOut = () => puter.auth.signOut();

export const getCurrentUser = async () => {
    try {
        return await puter.auth.getUser();
    } catch {
        return null;
    }
}

export const createProject = async ({ item, visibility = "private" }: CreateProjectParams): Promise<ActionResponse<DesignItem>> => {
    if (!PUTER_WORKER_URL) {
        console.warn('Missing VITE_PUTER_WORKER_URL; skip history fetch;');
        return { success: false, error: 'Configuration Error: Missing Worker URL' };
    }
    const projectId = item.id;

    const hosting = await getOrCreateHostingConfig();

    const hostedSource = projectId ?
        await uploadImageToHosting({ hosting, url: item.sourceImage, projectId, label: 'source', }) : null;

    const hostedRender = projectId && item.renderedImage ?
        await uploadImageToHosting({ hosting, url: item.renderedImage, projectId, label: 'rendered', }) : null;

    const resolvedSource = hostedSource?.url || (isHostedUrl(item.sourceImage)
        ? item.sourceImage
        : ''
    );

    if (!resolvedSource) {
        console.warn('Failed to host source image, skipping save.')
        return { success: false, error: 'Failed to upload source image.' };
    }

    const resolvedRender = hostedRender?.url
        ? hostedRender?.url
        : item.renderedImage && isHostedUrl(item.renderedImage)
            ? item.renderedImage
            : undefined;

    const {
        sourcePath: _sourcePath,
        renderedPath: _renderedPath,
        publicPath: _publicPath,
        ...rest
    } = item;

    const payload = {
        ...rest,
        sourceImage: resolvedSource,
        renderedImage: resolvedRender,
    }

    try {
        const response = await puter.workers.exec(`${PUTER_WORKER_URL}/api/projects/save`, {
            method: 'POST',
            body: JSON.stringify({
                project: payload,
                visibility
            })
        });

        if (!response.ok) {
            const text = await response.text();
            console.error('failed to save the project', text);
            return { success: false, error: `Save failed: ${text}` };
        }

        const data = (await response.json()) as { project?: DesignItem | null }

        if (!data?.project) {
            return { success: false, error: 'Invalid response from server' };
        }

        return { success: true, data: data.project };
    } catch (e) {
        console.log('Failed to save project', e)
        return { success: false, error: 'Network or Server Error during save' };
    }
}

export const getProjects = async (): Promise<ActionResponse<DesignItem[]>> => {
    if (!PUTER_WORKER_URL) {
        console.warn('Missing VITE_PUTER_WORKER_URL; skip history fetch;');
        return { success: false, error: 'Configuration Error: Missing Worker URL', data: [] };
    }

    try {
        const response = await puter.workers.exec(`${PUTER_WORKER_URL}/api/projects/list`, { method: 'GET' });

        if (!response.ok) {
            const text = await response.text();
            console.error('Failed to fetch history', text);
            return { success: false, error: `Service Unavailable: ${response.statusText}`, data: [] };
        }

        const data = (await response.json()) as { projects?: DesignItem[] | null };

        return { success: true, data: Array.isArray(data?.projects) ? data?.projects : [] };
    } catch (e: any) {
        // Quiet failure for network polling
        return { success: false, error: 'Network Error', data: [] };
    }
}

export const getProjectById = async ({ id }: { id: string }): Promise<ActionResponse<DesignItem>> => {
    if (!PUTER_WORKER_URL) {
        console.warn("Missing VITE_PUTER_WORKER_URL; skipping project fetch.");
        return { success: false, error: 'Configuration Error: Missing Worker URL' };
    }

    console.log("Fetching project with ID:", id);

    try {
        const response = await puter.workers.exec(
            `${PUTER_WORKER_URL}/api/projects/get?id=${encodeURIComponent(id)}`,
            { method: "GET" },
        );

        if (!response.ok) {
            const text = await response.text();
            console.warn("Project fetch warning:", text);
            return { success: false, error: `Fetch failed: ${text}` };
        }

        const data = (await response.json()) as {
            project?: DesignItem | null;
        };

        console.log("Fetched project data:", data);

        if (!data?.project) {
            return { success: false, error: 'Project not found' };
        }

        return { success: true, data: data.project };
    } catch (error) {
        console.error("Failed to fetch project:", error);
        return { success: false, error: 'Network Error during fetch' };
    }
};

export const deleteProject = async (id: string): Promise<ActionResponse<void>> => {
    if (!PUTER_WORKER_URL) {
        return { success: false, error: 'Configuration Error: Missing Worker URL' };
    }

    try {
        const response = await puter.workers.exec(`${PUTER_WORKER_URL}/api/projects/delete`, {
            method: 'POST',
            body: JSON.stringify({ id })
        });

        if (!response.ok) {
            const text = await response.text();
            return { success: false, error: `Delete failed: ${text}` };
        }

        return { success: true };
    } catch (e) {
        return { success: false, error: 'Network Error during delete' };
    }
}

export const renameProject = async (id: string, newName: string): Promise<ActionResponse<void>> => {
    if (!PUTER_WORKER_URL) {
        return { success: false, error: 'Configuration Error: Missing Worker URL' };
    }

    try {
        const response = await puter.workers.exec(`${PUTER_WORKER_URL}/api/projects/rename`, {
            method: 'POST',
            body: JSON.stringify({ id, name: newName })
        });

        if (!response.ok) {
            const text = await response.text();
            return { success: false, error: `Rename failed: ${text}` };
        }

        return { success: true };
    } catch (e) {
        return { success: false, error: 'Network or Server Error during rename' };
    }
}

export const shareProject = async (id: string): Promise<ActionResponse<string>> => {
    if (!PUTER_WORKER_URL) {
        return { success: false, error: 'Configuration Error: Missing Worker URL' };
    }

    try {
        // Try calling the share endpoint
        const response = await puter.workers.exec(`${PUTER_WORKER_URL}/api/projects/share`, {
            method: 'POST',
            body: JSON.stringify({ id })
        });

        if (!response.ok) {
            const text = await response.text();
            console.warn(`Share API failed: ${text}. Falling back to client-side link.`);
            // Fallback to local link below
        } else {
            const data = await response.json();
            if (data?.url) return { success: true, data: data.url };
        }

        // Fallback: Generate local link
        const url = `${window.location.origin}/visualizer/${id}`;
        return { success: true, data: url };

    } catch (e) {
        console.warn('Network Error during share, falling back to local link', e);
        // Fallback: Generate local link
        const url = `${window.location.origin}/visualizer/${id}`;
        return { success: true, data: url };
    }
}

export const publishProject = async (id: string): Promise<ActionResponse<string>> => {
    return shareProject(id);
}
export const checkRateLimit = async (): Promise<ActionResponse<{ allowed: boolean, cooldown: number, count: number }>> => {
    if (!PUTER_WORKER_URL) {
        return { success: true, data: { allowed: true, cooldown: 0, count: 0 } };
    }

    try {
        const response = await puter.workers.exec(`${PUTER_WORKER_URL}/api/limit/check`, {
            method: 'GET'
        });

        if (!response.ok) {
            const text = await response.text();
            console.error('Rate limit check worker error:', text);
            return { success: false, error: "Rate limit check failed" };
        }

        const data = await response.json();
        return { success: true, data };
    } catch (e) {
        return { success: false, error: String(e) };
    }
}

export const recordUsage = async (): Promise<ActionResponse<{ count: number }>> => {
    if (!PUTER_WORKER_URL) {
        return { success: true, data: { count: 0 } };
    }

    try {
        const response = await puter.workers.exec(`${PUTER_WORKER_URL}/api/limit/record`, {
            method: 'POST'
        });

        if (!response.ok) {
            const text = await response.text();
            console.error('Usage record worker error:', text);
            return { success: false, error: "Usage record failed" };
        }

        const data = await response.json();
        return { success: true, data };
    } catch (e) {
        return { success: false, error: String(e) };
    }
}
