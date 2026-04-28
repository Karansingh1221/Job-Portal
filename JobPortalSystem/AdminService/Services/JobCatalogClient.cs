using System.Net.Http.Json;

namespace AdminService.Services;

public class JobCatalogClient(HttpClient http, ILogger<JobCatalogClient> logger) : IJobCatalogClient
{
    /// <summary>
    /// Calls PATCH /jobs/{jobId}/status on JobCatalogService so it can update its own DB
    /// and sync the Elasticsearch index accordingly.
    /// </summary>
    public async Task NotifyStatusChangeAsync(Guid jobId, string status)
    {
        try
        {
            var response = await http.PatchAsJsonAsync(
                $"/jobs/{jobId}/status",
                new { Status = status });

            if (!response.IsSuccessStatusCode)
            {
                var body = await response.Content.ReadAsStringAsync();
                logger.LogWarning(
                    "JobCatalogClient: PATCH /jobs/{JobId}/status returned {StatusCode}. Body: {Body}",
                    jobId, (int)response.StatusCode, body);
            }
            else
            {
                logger.LogInformation(
                    "JobCatalogClient: job {JobId} status synced to '{Status}' in JobCatalogService/ES.",
                    jobId, status);
            }
        }
        catch (Exception ex)
        {
            // Log but do not throw — the DB update in AdminService already succeeded.
            // The JobSyncService background task will re-sync on next restart as a safety net.
            logger.LogError(ex,
                "JobCatalogClient: failed to notify JobCatalogService of status change for job {JobId}.", jobId);
        }
    }
}
