package com.snapscreen.snapscreen_api.controller;

import com.snapscreen.snapscreen_api.service.S3StorageService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.util.List;
import java.util.Optional;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

public class ResumeControllerTest {

    private MockMvc mockMvc;

    private S3StorageService s3StorageService;
    private Authentication authentication;

    private final String TEST_USER_ID = "testUserId";
    private final String TEST_OBJECT_KEY = "resumes/testUserId/resume.pdf";
    private final String TEST_PRESIGNED_URL = "https://example-bucket.s3.amazonaws.com/resumes/testUserId/resume.pdf";

    @BeforeEach
    public void setup() {
        s3StorageService = mock(S3StorageService.class);
        authentication = UsernamePasswordAuthenticationToken.authenticated(TEST_USER_ID, null, List.of());
        mockMvc = MockMvcBuilders.standaloneSetup(new ResumeController(s3StorageService)).build();
        
        // Default behavior for mocks
        when(s3StorageService.getPreSignedUrl(anyString(), anyLong())).thenReturn(TEST_PRESIGNED_URL);
    }

    @Test
    public void testUploadResume_Success() throws Exception {
        MockMultipartFile file = new MockMultipartFile(
                "file",
                "resume.pdf",
                "application/pdf",
                "test resume content".getBytes()
        );

        when(s3StorageService.uploadResume(eq(TEST_USER_ID), any())).thenReturn(TEST_OBJECT_KEY);

        mockMvc.perform(multipart("/api/resumes/upload")
                .file(file).principal(authentication))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.objectKey").value(TEST_OBJECT_KEY))
                .andExpect(jsonPath("$.url").value(TEST_PRESIGNED_URL))
                .andExpect(jsonPath("$.filename").value("resume.pdf"));
    }

    @Test
    public void testUploadResume_NoUrl() throws Exception {
        MockMultipartFile file = new MockMultipartFile(
                "file",
                "resume.pdf",
                "application/pdf",
                "test resume content".getBytes()
        );

        when(s3StorageService.uploadResume(eq(TEST_USER_ID), any())).thenReturn(TEST_OBJECT_KEY);
        when(s3StorageService.getPreSignedUrl(eq(TEST_OBJECT_KEY), anyLong())).thenReturn(null);

        mockMvc.perform(multipart("/api/resumes/upload")
                .file(file).principal(authentication))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.objectKey").value(TEST_OBJECT_KEY))
                .andExpect(jsonPath("$.url").doesNotExist())
                .andExpect(jsonPath("$.filename").value("resume.pdf"));
    }

    @Test
    public void testUploadResume_EmptyFile() throws Exception {
        MockMultipartFile file = new MockMultipartFile(
                "file",
                "empty.pdf",
                "application/pdf",
                new byte[0]
        );

        mockMvc.perform(multipart("/api/resumes/upload")
                .file(file).principal(authentication))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").value("File is empty"));
    }

    @Test
    public void testUploadResume_InvalidFileType() throws Exception {
        MockMultipartFile file = new MockMultipartFile(
                "file",
                "resume.exe",
                "application/octet-stream",
                "test content".getBytes()
        );

        mockMvc.perform(multipart("/api/resumes/upload")
                .file(file).principal(authentication))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").value("Invalid file type. Supported types: PDF, DOC, DOCX, TXT"));
    }

    @Test
    public void testGetUserResume_Success() throws Exception {
        when(s3StorageService.getUserResume(TEST_USER_ID)).thenReturn(Optional.of(TEST_OBJECT_KEY));

        mockMvc.perform(get("/api/resumes")
                .principal(authentication).contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.objectKey").value(TEST_OBJECT_KEY))
                .andExpect(jsonPath("$.url").value(TEST_PRESIGNED_URL))
                .andExpect(jsonPath("$.filename").value("resume.pdf"));
    }

    @Test
    public void testGetUserResume_NoUrl() throws Exception {
        when(s3StorageService.getUserResume(TEST_USER_ID)).thenReturn(Optional.of(TEST_OBJECT_KEY));
        when(s3StorageService.getPreSignedUrl(eq(TEST_OBJECT_KEY), anyLong())).thenReturn(null);

        mockMvc.perform(get("/api/resumes")
                .principal(authentication).contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.objectKey").value(TEST_OBJECT_KEY))
                .andExpect(jsonPath("$.url").doesNotExist())
                .andExpect(jsonPath("$.filename").value("resume.pdf"));
    }

    @Test
    public void testGetUserResume_NotFound() throws Exception {
        when(s3StorageService.getUserResume(TEST_USER_ID)).thenReturn(Optional.empty());

        mockMvc.perform(get("/api/resumes")
                .principal(authentication).contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isNotFound());
    }

    @Test
    public void testHasResume_True() throws Exception {
        when(s3StorageService.hasResume(TEST_USER_ID)).thenReturn(true);

        mockMvc.perform(get("/api/resumes/exists")
                .principal(authentication).contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.hasResume").value(true));
    }

    @Test
    public void testHasResume_False() throws Exception {
        when(s3StorageService.hasResume(TEST_USER_ID)).thenReturn(false);

        mockMvc.perform(get("/api/resumes/exists")
                .principal(authentication).contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.hasResume").value(false));
    }

    @Test
    public void testGetResumeUrl_Success() throws Exception {
        when(s3StorageService.getUserResume(TEST_USER_ID)).thenReturn(Optional.of(TEST_OBJECT_KEY));
        mockMvc.perform(get("/api/resumes/url")
                .param("objectKey", TEST_OBJECT_KEY)
                .principal(authentication).contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.url").value(TEST_PRESIGNED_URL));
    }

    @Test
    public void testGetResumeUrl_Null() throws Exception {
        when(s3StorageService.getUserResume(TEST_USER_ID)).thenReturn(Optional.of(TEST_OBJECT_KEY));
        when(s3StorageService.getPreSignedUrl(eq(TEST_OBJECT_KEY), anyLong())).thenReturn(null);

        mockMvc.perform(get("/api/resumes/url")
                .param("objectKey", TEST_OBJECT_KEY)
                .principal(authentication).contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").value("Failed to generate pre-signed URL"));
    }

    @Test
    public void testDeleteUserResume() throws Exception {
        doNothing().when(s3StorageService).deleteExistingResume(TEST_USER_ID);

        mockMvc.perform(delete("/api/resumes")
                .principal(authentication).contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk());

        verify(s3StorageService, times(1)).deleteExistingResume(TEST_USER_ID);
    }

    @Test
    void presignRequiresTheCurrentUsersStoredResume() throws Exception {
        when(s3StorageService.getUserResume(TEST_USER_ID)).thenReturn(Optional.of(TEST_OBJECT_KEY));
        mockMvc.perform(get("/api/resumes/url").principal(authentication)
                .param("objectKey", "unrelated-test-object.pdf"))
                .andExpect(status().isNotFound());
        verify(s3StorageService, never()).getPreSignedUrl(anyString(), anyLong());
    }
}
